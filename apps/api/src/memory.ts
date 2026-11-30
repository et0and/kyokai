import * as Domain from "@kyokai/domain";
import { Schema } from "effect";
import { Effect } from "effect";
import type { ObjectStore, Repository, TenantConfig } from "./services.ts";

const workspaceId = Schema.decodeSync(Domain.WorkspaceId)("ws-kyokai");
const userId = Schema.decodeSync(Domain.UserId)("u-demo");

const branding: Domain.Branding = {
  workspaceId,
  productName: "kyōkai",
  logoAssetId: null,
  primaryColor: "#006399",
  accentColor: "#26b5ce",
  fontFamily: "Inter, system-ui, sans-serif",
  customDomain: null,
};

const states: ReadonlyArray<Domain.IssueState> = [
  {
    id: Schema.decodeSync(Domain.IssueStateId)("s-backlog"),
    workspaceId,
    name: "Backlog",
    color: "#9ca3af",
    group: "backlog",
    position: 0,
  },
  {
    id: Schema.decodeSync(Domain.IssueStateId)("s-todo"),
    workspaceId,
    name: "Todo",
    color: "#6b7280",
    group: "unstarted",
    position: 1,
  },
  {
    id: Schema.decodeSync(Domain.IssueStateId)("s-progress"),
    workspaceId,
    name: "In Progress",
    color: "#f59e0b",
    group: "started",
    position: 2,
  },
  {
    id: Schema.decodeSync(Domain.IssueStateId)("s-done"),
    workspaceId,
    name: "Done",
    color: "#22c55e",
    group: "completed",
    position: 3,
  },
];

const config: TenantConfig = {
  branding,
  features: [
    { workspaceId, key: "board", enabled: true },
    { workspaceId, key: "media", enabled: true },
  ],
  states,
  priorities: ["none", "low", "medium", "high", "urgent"],
  fields: [],
};

export const makeMemoryRepository = (): Repository => {
  const projects = new Map<string, Domain.Project>();
  const issues = new Map<string, Domain.Issue>();
  const assets = new Map<string, Domain.MediaAsset>();
  const viewer: Domain.Viewer = {
    userId,
    workspaceId,
    login: "demo",
    name: "Demo User",
    avatarUrl: null,
  };
  const otherWorkspaceId = Schema.decodeSync(Domain.WorkspaceId)("ws-other");
  const otherViewer: Domain.Viewer = {
    userId: Schema.decodeSync(Domain.UserId)("u-other"),
    workspaceId: otherWorkspaceId,
    login: "other",
    name: "Other User",
    avatarUrl: null,
  };

  return {
    workspaceIdForHost: () => Effect.succeed(workspaceId),
    viewerForToken: (token) =>
      Effect.succeed(token === "dev-demo" ? viewer : token === "other-demo" ? otherViewer : null),
    configForWorkspace: () => Effect.succeed(config),
    listProjects: (workspace) =>
      Effect.succeed(
        Array.from(projects.values()).filter((project) => project.workspaceId === workspace),
      ),
    createProject: (project) =>
      Effect.sync(() => {
        projects.set(project.id, project);
      }),
    listIssues: (workspace, projectId) =>
      Effect.succeed(
        Array.from(issues.values()).filter(
          (issue) =>
            issue.workspaceId === workspace &&
            (projectId === null || issue.projectId === projectId),
        ),
      ),
    createIssue: (issue) =>
      Effect.sync(() => {
        issues.set(issue.id, issue);
      }),
    getIssue: (workspace, id) =>
      Effect.succeed(issues.get(id)?.workspaceId === workspace ? (issues.get(id) ?? null) : null),
    setState: (workspace, issueId, stateId, _group, updatedAt) =>
      Effect.sync(() => {
        const issue = issues.get(issueId);
        if (issue?.workspaceId !== workspace) return;
        if (issue !== undefined) {
          issues.set(issueId, {
            ...issue,
            stateId: Schema.decodeSync(Domain.IssueStateId)(stateId),
            updatedAt,
          });
        }
      }),
    createMediaAsset: (asset) =>
      Effect.sync(() => {
        assets.set(asset.id, asset);
      }),
    getMediaAsset: (workspace, id) =>
      Effect.succeed(assets.get(id)?.workspaceId === workspace ? (assets.get(id) ?? null) : null),
  };
};

export const makeMemoryObjectStore = (): ObjectStore => {
  const objects = new Map<string, Uint8Array>();
  return {
    presignPut: (key) =>
      Effect.succeed({ url: `/api/media/upload?key=${key}`, method: "PUT" as const }),
    put: (key, bytes) =>
      Effect.sync(() => {
        objects.set(key, bytes);
      }),
    get: (key) => Effect.succeed(objects.get(key) ?? null),
  };
};
