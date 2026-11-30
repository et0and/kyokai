# Lattice

A Plane-style project management app. Workspaces hold projects; projects hold issues; issues move through explicit states on a list or a board.

The stack is fixed: Effect TS and Effect UI for application code, Stylex for styles, Alchemy on Cloudflare for infrastructure, XState v5 machines adapted to Effect for domain transitions, Better Auth with GitHub OAuth, everystate for exhaustive machine verification, Vitest for unit tests, and Playwright for end-to-end tests.

See [docs/architecture.md](docs/architecture.md) for the data model and state machines. Progress decisions live in [decisions.tsv](decisions.tsv).
