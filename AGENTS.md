# Lattice

Smallest correct change. Follow local patterns. Verify before handoff.

## Stack rules

- Application code uses Effect TS and Effect UI only. Do not add React, Solid, Vue, Svelte, or hand-rolled DOM rendering.
- Styles use Stylex (`stylex.create`, `stylex.props`). No CSS modules, Tailwind, or inline style objects outside Stylex.
- Infrastructure is Alchemy on Cloudflare. Do not add Wrangler config by hand; Alchemy owns deploys.
- Domain transitions are XState v5 machines whose actions run Effect code. Do not scatter transition checks across components.
- Every machine gets an everystate verification spec. Verification runs in CI.
- Tests: Vitest for units, Playwright for end-to-end. Assert observable behavior, not internal calls.
- Auth is Better Auth with GitHub OAuth. Secrets come from the environment; never commit them.

## Code shape

- Parse external data at the boundary with Effect Schema. Trust internal types.
- One file owns one domain concept or one machine. Put shared runtime in `<domain>/shared.ts`.
- Descriptive names. No `any`, no `let`, no `try`/`catch` in app code. Use Effect errors.
- No deprecation shims. Update callers and delete the old API in the same change.
- Conventional commits: `feat|fix|chore|refactor(scope): subject`.

## Verification

- `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm verify:machines`, `pnpm test:e2e`.
- For UI work, compare rendered output against the Plane reference screenshots with agent-browser.
