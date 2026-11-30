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
```

`IssueState.group` is one of `backlog | unstarted | started | completed | cancelled`. The board columns are derived by grouping states on `group`, not by storing a column string on the issue.

## State machines

Domain transitions live in XState v5 machines. Effect code enters through machine actions and actors, never through components.

1. `issueLifecycle` — backlog, unstarted, started, completed, cancelled. Events: START, COMPLETE, CANCEL, REOPEN, MOVE, ASSIGN, SET_PRIORITY. Guards reject illegal moves (for example, COMPLETE from backlog without START is rejected because Plane requires work to begin).
2. `projectLifecycle` — planned, in progress, paused, completed, cancelled. Events: START, PAUSE, RESUME, COMPLETE, CANCEL, REOPEN.
3. `authSession` — signed out, signing in, signed in, failed. Events: SIGN_IN, SUCCESS, FAILURE, SIGN_OUT.
4. `boardDrag` — idle, dragging, dropping, error. Events: GRAB, HOVER, DROP, CANCEL. Guards reject dropping into a column that does not allow the issue's current group.

Each machine ships with an everystate spec that enumerates reachable states and asserted invariants. The verification command is part of the required test sequence.

## Boundaries

- HTTP requests enter an Elysia worker on Cloudflare, parse into Effect Schema types, then call pure domain functions.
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
