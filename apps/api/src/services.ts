import type {
  Branding,
  FeatureFlag,
  FieldDefinition,
  Issue,
  IssueState,
  MediaAsset,
  Priority,
  Project,
  Viewer,
  WorkspaceId,
  IssueLifecycleState,
} from "@kyokai/domain";
import { Context, Effect } from "effect";

export interface TenantConfig {
  readonly branding: Branding;
  readonly features: ReadonlyArray<FeatureFlag>;
  readonly states: ReadonlyArray<IssueState>;
  readonly priorities: ReadonlyArray<Priority>;
  readonly fields: ReadonlyArray<FieldDefinition>;
}

export class RepositoryError extends Error {
  readonly _tag = "RepositoryError" as const;
}

export interface Repository {
  readonly workspaceIdForHost: (host: string) => Effect.Effect<WorkspaceId | null, RepositoryError>;
  readonly viewerForToken: (token: string) => Effect.Effect<Viewer | null, RepositoryError>;
  readonly configForWorkspace: (
    workspaceId: WorkspaceId,
  ) => Effect.Effect<TenantConfig, RepositoryError>;
  readonly listProjects: (
    workspaceId: WorkspaceId,
  ) => Effect.Effect<ReadonlyArray<Project>, RepositoryError>;
  readonly createProject: (project: Project) => Effect.Effect<void, RepositoryError>;
  readonly listIssues: (
    workspaceId: WorkspaceId,
    projectId: string | null,
  ) => Effect.Effect<ReadonlyArray<Issue>, RepositoryError>;
  readonly createIssue: (issue: Issue) => Effect.Effect<void, RepositoryError>;
  readonly getIssue: (
    workspaceId: WorkspaceId,
    id: string,
  ) => Effect.Effect<Issue | null, RepositoryError>;
  readonly setState: (
    workspaceId: WorkspaceId,
    issueId: string,
    stateId: string,
    group: IssueLifecycleState,
    updatedAt: Date,
  ) => Effect.Effect<void, RepositoryError>;
  readonly createMediaAsset: (asset: MediaAsset) => Effect.Effect<void, RepositoryError>;
  readonly getMediaAsset: (
    workspaceId: WorkspaceId,
    id: string,
  ) => Effect.Effect<MediaAsset | null, RepositoryError>;
}

export const Repository = Context.Service<Repository>("Repository");

export interface ObjectStore {
  readonly presignPut: (
    key: string,
    contentType: string,
  ) => Effect.Effect<{ url: string; method: "PUT" }, RepositoryError>;
  readonly put: (key: string, bytes: Uint8Array) => Effect.Effect<void, RepositoryError>;
  readonly get: (key: string) => Effect.Effect<Uint8Array | null, RepositoryError>;
}

export const ObjectStore = Context.Service<ObjectStore>("ObjectStore");

export const json = <T>(body: T, status = 200): Response =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      "content-type": "application/json",
      "access-control-allow-origin": "*",
      "access-control-allow-headers": "content-type",
      "access-control-allow-methods": "GET,POST,PUT,OPTIONS",
    },
  });

export const text = (body: string, status = 200): Response =>
  new Response(body, {
    status,
    headers: { "content-type": "text/plain" },
  });
