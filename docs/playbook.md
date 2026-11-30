# Run playbook

This task has no single narrow playbook. It is a large greenfield build with UI parity work, so it runs under figure-it-out with high rigor. The cost of a wrong early data shape is high, and most later work depends on it.

## Definition of done

The run is done only when all of these are true on the real artifact.

1. `pnpm check` passes: typecheck, lint, Vitest units, and everystate verification.
2. `pnpm test:e2e` passes a scenario that signs in to the seeded workspace, creates a project, creates an issue, moves the issue with the state control, and opens issue detail. The board also accepts drag and drop, verified in the browser and captured at `artifacts/ui/drag-verified.png`.
3. The app renders in a browser. Screenshots of the project list, issue board, and issue detail are saved under `artifacts/ui/` and compared to the Plane reference shots under `reference-shots/`.
4. The README documents how to run every command above.

A passing build alone is not evidence. Each numbered item is checked by running it.

## Phases

Each phase ends in a check. Do not start the next phase before the current one passes.

1. **Frame.** Write the data shape and the falsifiable predicate. Done: [architecture.md](architecture.md) and this file.
2. **Ground.** Confirm the real APIs for Effect UI, Stylex, everystate, XState with Effect, Alchemy, and Better Auth. Riskiest unknown first. Done when a minimal app mounts and a minimal machine verifies.
3. **Domain.** Implement branded ids, Effect Schema models, and the four XState machines. Add everystate specs and Vitest behavior tests. Done when `pnpm verify:machines` and `pnpm test` pass.
4. **Worker.** Elysia worker with Better Auth GitHub login, tenant resolution, and D1 persistence. Done when auth, tenant scoping, and CRUD requests pass against a local D1 fixture.
5. **Tenant branding and media.** Branding config with runtime CSS variables, plus R2 presigned upload and confirm routes. Done when a branded tenant renders and an uploaded file is read back through the tenant-scoped route.
6. **UI shell and primitives.** Effect UI components with StyleX tokens and the Plane layout. Done when screenshots exist for the shell and a visual comparison is recorded.
7. **Feature wiring.** Project list, issue list, board, and issue detail connected to the worker. Done when the E2E scenario passes.
8. **Parity and handoff.** Compare against the Plane reference, fix measured deltas, document commands, and run the whole predicate again.

## Fan-out rule

Research runs in parallel because it touches no project files. Implementation writes to one checkout. Phases that share files are serialized. Two components with disjoint files may run in parallel worktrees only after the shared primitives are fixed.

## Decision trail

Every fork, check, pivot, and revert gets a row in `decisions.tsv`. The trail is committed because a reviewer needs it to trust a run this long.
