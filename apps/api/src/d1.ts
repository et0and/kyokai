import * as Domain from "@kyokai/domain";
import { and, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/d1";
import { Effect, Schema } from "effect";
import * as tables from "./db/schema";
import type { Env } from "./env";
import { RepositoryError, type ObjectStore, type Repository, type TenantConfig } from "./services";

const run = <A>(build: () => PromiseLike<A>) =>
  Effect.tryPromise({
    try: () => Promise.resolve(build()),
    catch: (cause) => new RepositoryError(String(cause)),
  });

const parse = <S extends Schema.Constraint>(schema: S, value: unknown) =>
  Schema.decodeUnknownEffect(schema)(value).pipe(
    Effect.mapError((cause) => new RepositoryError(String(cause))),
  );

export const makeD1Repository = (env: Env): Repository => {
  const db = drizzle(env.DB, { schema: tables });

  return {
    workspaceIdForHost: (host) =>
      Effect.map(
        run(() =>
          db.select().from(tables.workspaceDomains).where(eq(tables.workspaceDomains.host, host)),
        ),
        (rows) =>
          rows[0] === undefined ? null : Schema.decodeSync(Domain.WorkspaceId)(rows[0].workspaceId),
      ),

    viewerForToken: (token) =>
      Effect.gen(function* () {
        const sessions = yield* run(() =>
          db.select().from(tables.sessions).where(eq(tables.sessions.token, token)),
        );
        const session = sessions[0];
        if (session === undefined) return null;

        const users = yield* run(() =>
          db.select().from(tables.users).where(eq(tables.users.id, session.userId)),
        );
        const user = users[0];
        if (user === undefined) return null;

        const memberships = yield* run(() =>
          db
            .select()
            .from(tables.workspaceMembers)
            .where(eq(tables.workspaceMembers.userId, user.id)),
        );
        const existing = memberships[0]?.workspaceId;
        const workspaceId = Schema.decodeSync(Domain.WorkspaceId)(existing ?? `ws-${user.id}`);
        if (existing === undefined) {
          yield* run(() =>
            db.insert(tables.workspaceMembers).values({
              id: `m-${user.id}`,
              workspaceId,
              userId: user.id,
              role: "owner",
              joinedAt: new Date().toISOString(),
            }),
          );
          yield* run(() =>
            db.insert(tables.branding).values({
              workspaceId,
              productName: "kyōkai",
              logoAssetId: null,
              primaryColor: "#006399",
              accentColor: "#26b5ce",
              fontFamily: "Inter, system-ui, sans-serif",
              customDomain: null,
            }),
          );
          yield* run(() =>
            db.insert(tables.featureFlags).values([
              { workspaceId, key: "board", enabled: 1 },
              { workspaceId, key: "media", enabled: 1 },
            ]),
          );
          yield* run(() =>
            db.insert(tables.issueStates).values({
              id: `s-${workspaceId}-backlog`,
              workspaceId,
              name: "Backlog",
              color: "#848890",
              group: "backlog",
              position: 0,
            }),
          );
        }
        return {
          userId: Schema.decodeSync(Domain.UserId)(user.id),
          workspaceId,
          login: user.email,
          name: user.name,
          avatarUrl: user.image,
        };
      }),

    configForWorkspace: (workspaceId) =>
      Effect.gen(function* () {
        const [brandingRows, flagRows, stateRows, fieldRows] = yield* Effect.all([
          run(() =>
            db.select().from(tables.branding).where(eq(tables.branding.workspaceId, workspaceId)),
          ),
          run(() =>
            db
              .select()
              .from(tables.featureFlags)
              .where(eq(tables.featureFlags.workspaceId, workspaceId)),
          ),
          run(() =>
            db
              .select()
              .from(tables.issueStates)
              .where(eq(tables.issueStates.workspaceId, workspaceId)),
          ),
          run(() =>
            db
              .select()
              .from(tables.fieldDefinitions)
              .where(eq(tables.fieldDefinitions.workspaceId, workspaceId)),
          ),
        ]);
        const branding = yield* parse(
          Domain.Branding,
          brandingRows[0] ?? {
            workspaceId,
            productName: "kyōkai",
            logoAssetId: null,
            primaryColor: "#006399",
            accentColor: "#26b5ce",
            fontFamily: "Inter, system-ui, sans-serif",
            customDomain: null,
          },
        );
        const features = yield* Effect.forEach(flagRows, (row) =>
          parse(Domain.FeatureFlag, { ...row, enabled: row.enabled === 1 }),
        );
        const states = yield* Effect.forEach(stateRows, (row) => parse(Domain.IssueState, row));
        const fields = yield* Effect.forEach(fieldRows, (row) =>
          parse(Domain.FieldDefinition, {
            ...row,
            options: JSON.parse(row.options) as ReadonlyArray<string>,
          }),
        );
        return {
          branding,
          features,
          states,
          priorities: ["none", "low", "medium", "high", "urgent"] as const,
          fields,
        } satisfies TenantConfig;
      }),

    listProjects: (workspaceId) =>
      Effect.flatMap(
        run(() =>
          db.select().from(tables.projects).where(eq(tables.projects.workspaceId, workspaceId)),
        ),
        (rows) => Effect.forEach(rows, (row) => parse(Domain.Project, row)),
      ),

    createProject: (project) =>
      Effect.flatMap(
        run(() =>
          db.insert(tables.projects).values({
            id: project.id,
            workspaceId: project.workspaceId,
            key: project.key,
            name: project.name,
            description: project.description,
            state: project.state,
            priority: project.priority,
            leadId: project.leadId,
            startAt: project.startAt?.toISOString() ?? null,
            targetAt: project.targetAt?.toISOString() ?? null,
            createdAt: project.createdAt.toISOString(),
          }),
        ),
        () => Effect.void,
      ),

    listIssues: (workspaceId, projectId) => {
      const condition =
        projectId === null
          ? eq(tables.issues.workspaceId, workspaceId)
          : and(eq(tables.issues.workspaceId, workspaceId), eq(tables.issues.projectId, projectId));
      return Effect.flatMap(
        run(() => db.select().from(tables.issues).where(condition)),
        (rows) =>
          Effect.forEach(rows, (row) =>
            parse(Domain.Issue, {
              ...row,
              labelIds: JSON.parse(row.labelIds) as ReadonlyArray<string>,
            }),
          ),
      );
    },

    createIssue: (issue) =>
      Effect.flatMap(
        run(() =>
          db.insert(tables.issues).values({
            id: issue.id,
            workspaceId: issue.workspaceId,
            projectId: issue.projectId,
            number: issue.number,
            title: issue.title,
            description: issue.description,
            stateId: issue.stateId,
            priority: issue.priority,
            assigneeId: issue.assigneeId,
            labelIds: JSON.stringify(issue.labelIds),
            estimate: issue.estimate,
            dueAt: issue.dueAt?.toISOString() ?? null,
            parentId: issue.parentId,
            createdBy: issue.createdBy,
            createdAt: issue.createdAt.toISOString(),
            updatedAt: issue.updatedAt.toISOString(),
          }),
        ),
        () => Effect.void,
      ),

    getIssue: (workspaceId, id) =>
      Effect.flatMap(
        run(() =>
          db
            .select()
            .from(tables.issues)
            .where(and(eq(tables.issues.workspaceId, workspaceId), eq(tables.issues.id, id))),
        ),
        (rows) =>
          rows[0] === undefined
            ? Effect.succeed(null)
            : parse(Domain.Issue, {
                ...rows[0],
                labelIds: JSON.parse(rows[0].labelIds) as ReadonlyArray<string>,
              }),
      ),

    setState: (workspaceId, issueId, stateId, _group, updatedAt) =>
      Effect.flatMap(
        run(() =>
          db
            .update(tables.issues)
            .set({ stateId, updatedAt: updatedAt.toISOString() })
            .where(and(eq(tables.issues.workspaceId, workspaceId), eq(tables.issues.id, issueId))),
        ),
        () => Effect.void,
      ),

    createMediaAsset: (asset) =>
      Effect.flatMap(
        run(() =>
          db.insert(tables.mediaAssets).values({
            id: asset.id,
            workspaceId: asset.workspaceId,
            r2Key: asset.r2Key,
            contentType: asset.contentType,
            byteSize: asset.byteSize,
            filename: asset.filename,
            uploadedBy: asset.uploadedBy,
            createdAt: asset.createdAt.toISOString(),
          }),
        ),
        () => Effect.void,
      ),

    getMediaAsset: (workspaceId, id) =>
      Effect.flatMap(
        run(() =>
          db
            .select()
            .from(tables.mediaAssets)
            .where(
              and(eq(tables.mediaAssets.workspaceId, workspaceId), eq(tables.mediaAssets.id, id)),
            ),
        ),
        (rows) =>
          rows[0] === undefined ? Effect.succeed(null) : parse(Domain.MediaAsset, rows[0]),
      ),
  };
};

export const makeR2ObjectStore = (env: Env): ObjectStore => ({
  presignPut: (_key, _contentType) =>
    Effect.succeed({ url: "/api/media/upload", method: "PUT" as const }),
  put: (key, bytes) =>
    Effect.tryPromise({
      try: async () => {
        await env.MEDIA.put(key, bytes);
      },
      catch: (cause) => new RepositoryError(String(cause)),
    }),
  get: (key) =>
    Effect.flatMap(
      Effect.tryPromise({
        try: () => env.MEDIA.get(key),
        catch: (cause) => new RepositoryError(String(cause)),
      }),
      (object) =>
        Effect.tryPromise({
          try: async () => (object === null ? null : new Uint8Array(await object.arrayBuffer())),
          catch: (cause) => new RepositoryError(String(cause)),
        }),
    ),
});
