# Architecture

## Goal

Build the smallest Plane-like project manager that still behaves like the real product: sign in with GitHub, pick a workspace, create projects, create issues, move issues between states on a list or board, and see issue detail. Everything above that is secondary.

## Core data shape

All identifiers are branded strings. Every record carries `workspaceId` so tenant isolation is a type-level fact, not a runtime hope.

```
Workspace   { id, slug, name, icon, ownerId, createdAt }
Member      { id, workspaceId, userId, role: owner|admin|member, joinedAt }
Project     { id, workspaceId, key, name, description, state, priority, leadId, startAt, targetAt }
IssueState  { id, workspaceId, name, color, group, position }
Issue       { id, workspaceId, projectId|null, number, title, description,
              stateId, priority, assigneeId|null, labels[], estimate, dueAt,
              parentId|null, createdBy, createdAt, updatedAt }
Label       { id, workspaceId, name, color }
Activity    { id, workspaceId, entityId, actorId, kind, at }
Branding    { workspaceId, productName, logoAssetId|null, primaryColor,
              accentColor, fontFamily, customDomain|null }
Setting     { workspaceId, key, value }
FeatureFlag { workspaceId, key, enabled }
FieldDef    { id, workspaceId, name, type, options[], position }
FieldValue  { workspaceId, issueId, fieldId, value }
MediaAsset  { id, workspaceId, r2Key, contentType, byteSize, filename,
              uploadedBy, createdAt }
```

`IssueState.group` is one of `backlog | unstarted | started | completed | cancelled`. The board columns are derived by grouping states on `group`, not by storing a column string on the issue.

## Tenancy and white labelling

A workspace is the tenant boundary. Every domain record, every D1 query, and every R2 key carries `workspaceId`. The worker resolves the tenant from the signed-in session, then passes a `Viewer` that holds the resolved `workspaceId` into each domain call. A request for one tenant cannot name another tenant's record, because record ids are branded by tenant at creation and queries always include the tenant key.

Every tenant requirement and customization is data, never code. A `TenantSetting` row has a typed key and a JSON value validated by an Effect Schema for that key. The keys cover branding, feature flags, issue states, priority levels, issue types, board groups, custom fields, and workflow rules. The worker reads settings at the request boundary and returns them with the session. The browser renders from those settings, so adding a state or a field never needs a code change or a rebuild.

`Branding` holds the product name, logo asset id, two colors, a font family, and an optional custom domain. The browser reads branding once after sign-in and writes CSS custom properties on the document root. StyleX styles reference those properties. A custom domain resolves to the same app; the worker maps the `Host` header to a workspace before it reads the session.

`FeatureFlag` rows gate UI and routes. `CustomFieldDefinition` rows describe fields, and `CustomFieldValue` rows hold per-issue values. Both are validated against a field type union of text, number, select, date, and person.

## Effect RPC opportunities

The HTTP surface stays web-standard for Better Auth callbacks and binary media. The typed read and command calls are good candidates for `effect/rpc`: `session`, `listProjects`, `listIssues`, `createProject`, `createIssue`, and `transitionIssue` all have Schemas on both sides and would gain end-to-end type safety and batched calls. A future change can expose an `RpcGroup` alongside the HTTP router, keep HTTP for `/api/auth/*` and `/api/media/*`, and have the Effect UI commands call the RPC client. That refactor is deliberately deferred until the deployed HTTP path is verified.

## Media

Uploaded media always lives in R2. The client asks the worker for a key of the form `workspaces/<workspaceId>/<assetId>/<filename>`, PUTs the bytes to a worker route that checks the tenant prefix and writes them to the R2 binding, then calls a confirm route that writes the `MediaAsset` row. Serving goes through a worker route that checks the session's tenant before reading the object. Nothing writes media to disk or to D1.

## State machines

Domain transitions live in XState v6 machines. Effect code enters through machine actions and actors, never through components.

1. `issueLifecycle` — backlog, unstarted, started, completed, cancelled. Events: START, COMPLETE, CANCEL, REOPEN, MOVE, ASSIGN, SET_PRIORITY. Guards reject illegal moves (for example, COMPLETE from backlog without START is rejected because Plane requires work to begin).
2. `projectLifecycle` — planned, in progress, paused, completed, cancelled. Events: START, PAUSE, RESUME, COMPLETE, CANCEL, REOPEN.
3. `authSession` — signed out, signing in, signed in, failed. Events: SIGN_IN, SUCCESS, FAILURE, SIGN_OUT.
4. `boardDrag` — idle, dragging, dropping, error. Events: GRAB, HOVER, DROP, CANCEL. Guards reject dropping into a column that does not allow the issue's current group.

Each machine has a TLA+ spec and a TLC config checked by everystate. everystate reads TLA+, not XState, so the Vitest suite records real machine runs as JSONL traces and calls `conform` to prove the implementation follows the checked model. Both the model check and the conformance check run in CI.

## Boundaries

- HTTP requests enter an Effect `HttpRouter` in a Cloudflare Worker, parse into Effect Schema types, then call pure domain functions.
- The browser app reads the same domain types from a shared package. No framework-specific types cross that boundary.
- Better Auth owns sessions. The worker reads the session at the request boundary and passes a `Viewer` into domain calls.
- D1 is the only persistence. Every query is scoped by `workspaceId`.

## Delivery order

Each step ends in a check that can run on its own.

1. Repo, toolchain, and everystate baseline green.
2. Domain schemas and machine specs verified.
3. Worker API with GitHub auth and D1 persistence.
4. Effect UI shell with Stylex, matched to Plane reference screenshots.
5. Issue list, board, and detail wired to the API.
6. Playwright end-to-end flows and browser comparison.
