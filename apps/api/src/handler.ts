import * as Domain from "@kyokai/domain";
import { Effect, Schema } from "effect";
import { json, ObjectStore, Repository, RepositoryError } from "./services";

class ApiError extends Error {
  readonly _tag = "ApiError" as const;
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

const fail = (status: number, message: string) => Effect.fail(new ApiError(status, message));

const body = (request: Request): Effect.Effect<string, ApiError> =>
  Effect.tryPromise({
    try: () => request.text(),
    catch: () => new ApiError(400, "Could not read request body"),
  });

const parse = <S extends Schema.Constraint>(schema: S, input: string) =>
  Effect.try({
    try: () => JSON.parse(input) as unknown,
    catch: () => new ApiError(400, "Invalid JSON body"),
  }).pipe(
    Effect.flatMap(Schema.decodeEffect(schema)),
    Effect.mapError(() => new ApiError(400, "Invalid request body")),
  );

const tokenFrom = (request: Request): string | undefined => {
  const cookie = request.headers.get("cookie") ?? "";
  const parts = cookie.split(";").map((part) => part.trim());
  const dev = parts.find((part) => part.startsWith("kyokai_session="));
  if (dev !== undefined) return dev.slice("kyokai_session=".length);
  const auth = parts.find((part) => part.startsWith("better-auth.session_token="));
  return auth?.slice("better-auth.session_token=".length);
};

const requireViewer = (request: Request) =>
  Effect.gen(function* () {
    const repository = yield* Repository;
    const token = tokenFrom(request);
    const viewer = token === undefined ? null : yield* repository.viewerForToken(token);
    if (viewer === null) return yield* fail(401, "Sign in required");
    return viewer;
  });

const route = (
  request: Request,
): Effect.Effect<Response, ApiError | RepositoryError, Repository | ObjectStore> =>
  Effect.gen(function* () {
    const url = new URL(request.url);
    const path = url.pathname;
    const repository = yield* Repository;
    const store = yield* ObjectStore;

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204 });
    }

    if (path === "/api/dev-login" && request.method === "POST") {
      const response = json({ ok: true });
      response.headers.set("set-cookie", "kyokai_session=dev-demo; Path=/; HttpOnly; SameSite=Lax");
      return response;
    }

    const viewer = yield* requireViewer(request);
    const config = yield* repository.configForWorkspace(viewer.workspaceId);

    if (path === "/api/session" && request.method === "GET") {
      return json({ viewer, config });
    }

    if (path === "/api/projects" && request.method === "GET") {
      return json(yield* repository.listProjects(viewer.workspaceId));
    }

    if (path === "/api/projects" && request.method === "POST") {
      const input = yield* parse(
        Schema.Struct({
          name: Schema.NonEmptyString,
          key: Schema.NonEmptyString,
          description: Schema.String,
        }),
        yield* body(request),
      );
      const now = new Date();
      const project: Domain.Project = {
        id: Schema.decodeSync(Domain.ProjectId)(crypto.randomUUID()),
        workspaceId: viewer.workspaceId,
        key: input.key,
        name: input.name,
        description: input.description,
        state: "planned",
        priority: "none",
        leadId: null,
        startAt: null,
        targetAt: null,
        createdAt: now,
      };
      yield* repository.createProject(project);
      return json(project, 201);
    }

    if (path === "/api/issues" && request.method === "GET") {
      const projectId = url.searchParams.get("projectId");
      return json(yield* repository.listIssues(viewer.workspaceId, projectId));
    }

    if (path === "/api/issues" && request.method === "POST") {
      const input = yield* parse(
        Schema.Struct({
          projectId: Schema.NullOr(Schema.String),
          title: Schema.NonEmptyString,
          description: Schema.String,
          priority: Domain.Priority,
        }),
        yield* body(request),
      );
      const now = new Date();
      const issue: Domain.Issue = {
        id: Schema.decodeSync(Domain.IssueId)(crypto.randomUUID()),
        workspaceId: viewer.workspaceId,
        projectId:
          input.projectId === null ? null : Schema.decodeSync(Domain.ProjectId)(input.projectId),
        number: (yield* repository.listIssues(viewer.workspaceId, null)).length + 1,
        title: input.title,
        description: input.description,
        stateId: config.states[0]?.id ?? Schema.decodeSync(Domain.IssueStateId)("s-backlog"),
        priority: input.priority,
        assigneeId: null,
        labelIds: [],
        estimate: null,
        dueAt: null,
        parentId: null,
        createdBy: viewer.userId,
        createdAt: now,
        updatedAt: now,
      };
      yield* repository.createIssue(issue);
      return json(issue, 201);
    }

    const transitionMatch = path.match(/^\/api\/issues\/([^/]+)\/transition$/);
    if (transitionMatch !== null && request.method === "POST") {
      const issueId = transitionMatch[1] ?? "";
      const input = yield* parse(Schema.Struct({ event: Schema.String }), yield* body(request));
      const issue = yield* repository.getIssue(viewer.workspaceId, issueId);
      if (issue === null) return yield* fail(404, "Issue not found");
      const current = config.states.find((state) => state.id === issue.stateId);
      if (current === undefined) return yield* fail(409, "Unknown issue state");
      const event = input.event as Domain.IssueEventName;
      const nextGroup = Domain.nextIssueState(current.group, event);
      if (nextGroup === null) return yield* fail(409, "Illegal transition");
      const target = config.states.find((state) => state.group === nextGroup);
      if (target === undefined) return yield* fail(409, "No state for group");
      yield* repository.setState(viewer.workspaceId, issueId, target.id, nextGroup, new Date());
      return json({ id: issueId, stateId: target.id, group: nextGroup });
    }

    if (path === "/api/media/presign" && request.method === "POST") {
      const input = yield* parse(
        Schema.Struct({
          filename: Schema.NonEmptyString,
          contentType: Schema.NonEmptyString,
          byteSize: Schema.Number,
        }),
        yield* body(request),
      );
      const id = Schema.decodeSync(Domain.MediaAssetId)(crypto.randomUUID());
      const key = `workspaces/${viewer.workspaceId}/${id}/${input.filename}`;
      const signed = yield* store.presignPut(key, input.contentType);
      return json({ assetId: id, key, ...signed });
    }

    if (path === "/api/media/confirm" && request.method === "POST") {
      const input = yield* parse(
        Schema.Struct({
          assetId: Schema.NonEmptyString,
          key: Schema.NonEmptyString,
          contentType: Schema.NonEmptyString,
          byteSize: Schema.Number,
          filename: Schema.NonEmptyString,
        }),
        yield* body(request),
      );
      const expectedPrefix = `workspaces/${viewer.workspaceId}/${input.assetId}/`;
      if (!input.key.startsWith(expectedPrefix)) {
        return yield* fail(403, "Wrong tenant");
      }
      const asset: Domain.MediaAsset = {
        id: Schema.decodeSync(Domain.MediaAssetId)(input.assetId),
        workspaceId: viewer.workspaceId,
        r2Key: input.key,
        contentType: input.contentType,
        byteSize: input.byteSize,
        filename: input.filename,
        uploadedBy: viewer.userId,
        createdAt: new Date(),
      };
      yield* repository.createMediaAsset(asset);
      return json(asset, 201);
    }

    if (path === "/api/media/upload" && request.method === "PUT") {
      const key = url.searchParams.get("key") ?? "";
      if (!key.startsWith(`workspaces/${viewer.workspaceId}/`)) {
        return yield* fail(403, "Wrong tenant");
      }
      const bytes = new Uint8Array(
        yield* Effect.tryPromise({
          try: () => request.arrayBuffer(),
          catch: () => new ApiError(400, "Invalid upload"),
        }),
      );
      yield* store.put(key, bytes);
      return json({ ok: true });
    }

    const mediaMatch = path.match(/^\/api\/media\/([^/]+)$/);
    if (mediaMatch !== null && request.method === "GET") {
      const asset = yield* repository.getMediaAsset(viewer.workspaceId, mediaMatch[1] ?? "");
      if (asset === null) return yield* fail(404, "Media not found");
      const bytes = yield* store.get(asset.r2Key);
      if (bytes === null) return yield* fail(404, "Media not found");
      const buffer = new ArrayBuffer(bytes.byteLength);
      new Uint8Array(buffer).set(bytes);
      return new Response(buffer, {
        headers: { "content-type": asset.contentType },
      });
    }

    return yield* fail(404, "Not found");
  });

export const handle = (
  request: Request,
): Effect.Effect<Response, never, Repository | ObjectStore> =>
  Effect.catch(route(request), (error: ApiError | RepositoryError) =>
    Effect.succeed(json({ error: error.message }, error instanceof ApiError ? error.status : 500)),
  );
