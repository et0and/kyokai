import * as Domain from "@kyokai/domain";
import { Effect, Schema } from "effect";
import type { Env } from "./env.ts";
import {
  RepositoryError,
  type ObjectStore,
  type Repository,
  type TenantConfig,
} from "./services.ts";

const rows = <T>(env: Env, sql: string, values: ReadonlyArray<unknown>) =>
  Effect.tryPromise({
    try: async () =>
      ((
        await env.DB.prepare(sql)
          .bind(...values)
          .all()
      ).results ?? []) as Array<T>,
    catch: (cause) => new RepositoryError(String(cause)),
  });

const run = (env: Env, sql: string, values: ReadonlyArray<unknown>) =>
  Effect.tryPromise({
    try: () =>
      env.DB.prepare(sql)
        .bind(...values)
        .run(),
    catch: (cause) => new RepositoryError(String(cause)),
  });

const decodeMany = <S extends Schema.Constraint>(
  schema: S,
  values: ReadonlyArray<Schema.Codec.Encoded<S>>,
) =>
  Effect.forEach(values, (value) =>
    Schema.decodeEffect(schema)(value).pipe(
      Effect.mapError((cause) => new RepositoryError(String(cause))),
    ),
  );

export const makeD1Repository = (env: Env): Repository => ({
  workspaceIdForHost: (host) =>
    Effect.map(
      rows<{ workspaceId: string }>(
        env,
        "SELECT workspaceId FROM workspace_domains WHERE host = ?",
        [host],
      ),
      (found) =>
        found[0]?.workspaceId === undefined
          ? null
          : Schema.decodeSync(Domain.WorkspaceId)(found[0].workspaceId),
    ),

  viewerForToken: (token) =>
    Effect.gen(function* () {
      const found = yield* rows<{
        userId: string;
        login: string;
        name: string;
        image: string | null;
      }>(
        env,
        `SELECT s.userId, u.name, u.email AS login, u.image
         FROM session s JOIN user u ON u.id = s.userId
         WHERE s.token = ? LIMIT 1`,
        [token],
      );
      const row = found[0];
      if (row === undefined) return null;

      const memberships = yield* rows<{ workspaceId: string }>(
        env,
        "SELECT workspaceId FROM workspace_member WHERE userId = ? LIMIT 1",
        [row.userId],
      );
      const existing = memberships[0]?.workspaceId;
      const workspaceId = Schema.decodeSync(Domain.WorkspaceId)(existing ?? `ws-${row.userId}`);
      if (existing === undefined) {
        yield* run(
          env,
          `INSERT OR IGNORE INTO workspace_member (id, workspaceId, userId, role, joinedAt)
           VALUES (?, ?, ?, ?, ?)`,
          [`m-${row.userId}`, workspaceId, row.userId, "owner", new Date().toISOString()],
        );
        yield* run(
          env,
          `INSERT OR IGNORE INTO branding (workspaceId, productName, logoAssetId,
             primaryColor, accentColor, fontFamily, customDomain)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [workspaceId, "kyōkai", null, "#006399", "#26b5ce", "Inter, system-ui, sans-serif", null],
        );
        yield* run(
          env,
          `INSERT OR IGNORE INTO feature_flag (workspaceId, key, enabled)
           VALUES (?, ?, ?), (?, ?, ?)`,
          [workspaceId, "board", 1, workspaceId, "media", 1],
        );
        const backlog = Schema.decodeSync(Domain.IssueStateId)(`s-${workspaceId}-backlog`);
        yield* run(
          env,
          `INSERT OR IGNORE INTO issue_state (id, workspaceId, name, color, groupName, position)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [backlog, workspaceId, "Backlog", "#848890", "backlog", 0],
        );
      }
      return {
        userId: Schema.decodeSync(Domain.UserId)(row.userId),
        workspaceId,
        login: row.login,
        name: row.name,
        avatarUrl: row.image,
      };
    }),

  configForWorkspace: (workspaceId) =>
    Effect.gen(function* () {
      const [brandingRow, flags, states, fields] = yield* Effect.all([
        rows<Schema.Codec.Encoded<typeof Domain.Branding>>(
          env,
          "SELECT * FROM branding WHERE workspaceId = ?",
          [workspaceId],
        ),
        rows<Schema.Codec.Encoded<typeof Domain.FeatureFlag>>(
          env,
          "SELECT * FROM feature_flag WHERE workspaceId = ?",
          [workspaceId],
        ),
        rows<Schema.Codec.Encoded<typeof Domain.IssueState>>(
          env,
          `SELECT id, workspaceId, name, color, groupName AS "group", position
           FROM issue_state WHERE workspaceId = ? ORDER BY position`,
          [workspaceId],
        ),
        rows<Schema.Codec.Encoded<typeof Domain.FieldDefinition>>(
          env,
          "SELECT * FROM field_definition WHERE workspaceId = ? ORDER BY position",
          [workspaceId],
        ),
      ]);
      const branding = yield* Schema.decodeEffect(Domain.Branding)(
        brandingRow[0] ?? {
          workspaceId,
          productName: "kyōkai",
          logoAssetId: null,
          primaryColor: "#006399",
          accentColor: "#26b5ce",
          fontFamily: "Inter, system-ui, sans-serif",
          customDomain: null,
        },
      ).pipe(Effect.mapError((cause) => new RepositoryError(String(cause))));
      return {
        branding,
        features: yield* decodeMany(Domain.FeatureFlag, flags),
        states: yield* decodeMany(Domain.IssueState, states),
        priorities: ["none", "low", "medium", "high", "urgent"] as const,
        fields: yield* decodeMany(Domain.FieldDefinition, fields),
      } satisfies TenantConfig;
    }),

  listProjects: (workspaceId) =>
    Effect.flatMap(
      rows<Schema.Codec.Encoded<typeof Domain.Project>>(
        env,
        "SELECT * FROM project WHERE workspaceId = ?",
        [workspaceId],
      ),
      (found) => decodeMany(Domain.Project, found),
    ),

  createProject: (project) =>
    Effect.flatMap(
      run(
        env,
        `INSERT INTO project (id, workspaceId, key, name, description, state, priority, leadId, startAt, targetAt, createdAt)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          project.id,
          project.workspaceId,
          project.key,
          project.name,
          project.description,
          project.state,
          project.priority,
          project.leadId,
          project.startAt?.toISOString() ?? null,
          project.targetAt?.toISOString() ?? null,
          project.createdAt.toISOString(),
        ],
      ),
      () => Effect.void,
    ),

  listIssues: (workspaceId, projectId) =>
    Effect.flatMap(
      rows<Schema.Codec.Encoded<typeof Domain.Issue>>(
        env,
        `SELECT * FROM issue WHERE workspaceId = ?
         AND (? IS NULL OR projectId = ?) ORDER BY number`,
        [workspaceId, projectId, projectId],
      ),
      (found) => decodeMany(Domain.Issue, found),
    ),

  createIssue: (issue) =>
    Effect.flatMap(
      run(
        env,
        `INSERT INTO issue (id, workspaceId, projectId, number, title, description, stateId, priority,
           assigneeId, labelIds, estimate, dueAt, parentId, createdBy, createdAt, updatedAt)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          issue.id,
          issue.workspaceId,
          issue.projectId,
          issue.number,
          issue.title,
          issue.description,
          issue.stateId,
          issue.priority,
          issue.assigneeId,
          JSON.stringify(issue.labelIds),
          issue.estimate,
          issue.dueAt?.toISOString() ?? null,
          issue.parentId,
          issue.createdBy,
          issue.createdAt.toISOString(),
          issue.updatedAt.toISOString(),
        ],
      ),
      () => Effect.void,
    ),

  getIssue: (workspaceId, id) =>
    Effect.flatMap(
      rows<Schema.Codec.Encoded<typeof Domain.Issue>>(
        env,
        "SELECT * FROM issue WHERE workspaceId = ? AND id = ?",
        [workspaceId, id],
      ),
      (found) =>
        found[0] === undefined
          ? Effect.succeed(null)
          : Schema.decodeEffect(Domain.Issue)(found[0]).pipe(
              Effect.mapError((cause) => new RepositoryError(String(cause))),
            ),
    ),

  setState: (workspaceId, issueId, stateId, _group, updatedAt) =>
    Effect.flatMap(
      run(env, "UPDATE issue SET stateId = ?, updatedAt = ? WHERE workspaceId = ? AND id = ?", [
        stateId,
        updatedAt.toISOString(),
        workspaceId,
        issueId,
      ]),
      () => Effect.void,
    ),

  createMediaAsset: (asset) =>
    Effect.flatMap(
      run(
        env,
        `INSERT INTO media_asset (id, workspaceId, r2Key, contentType, byteSize, filename, uploadedBy, createdAt)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          asset.id,
          asset.workspaceId,
          asset.r2Key,
          asset.contentType,
          asset.byteSize,
          asset.filename,
          asset.uploadedBy,
          asset.createdAt.toISOString(),
        ],
      ),
      () => Effect.void,
    ),

  getMediaAsset: (workspaceId, id) =>
    Effect.flatMap(
      rows<Schema.Codec.Encoded<typeof Domain.MediaAsset>>(
        env,
        "SELECT * FROM media_asset WHERE workspaceId = ? AND id = ?",
        [workspaceId, id],
      ),
      (found) =>
        found[0] === undefined
          ? Effect.succeed(null)
          : Schema.decodeEffect(Domain.MediaAsset)(found[0]).pipe(
              Effect.mapError((cause) => new RepositoryError(String(cause))),
            ),
    ),
});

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
