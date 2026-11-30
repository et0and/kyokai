# kyōkai

A Plane-style project manager built with Effect TS, Effect UI, StyleX, and Alchemy on Cloudflare. Workspaces hold projects; projects hold issues; issues move between states on a list or a board.

## Run locally

```sh
pnpm install
pnpm dev
```

Open `http://127.0.0.1:5173` and choose **Sign in with GitHub**. Local development uses a demo session and an in-memory store, so no credentials are needed. `apps/api/src/dev-server.ts` serves the API on `http://127.0.0.1:8787` and Vite proxies `/api` to it.

## Check everything

```sh
pnpm check       # typecheck, Effect language service, lint, Vitest, everystate
pnpm test:e2e    # Playwright flow against the local app
pnpm build       # production bundle
```

`pnpm check` runs `effect-tsgo` over every package so the Effect language service diagnostics apply. Local E2E screenshots land in `artifacts/ui/`.

## Deploy

Create an Alchemy stage and set the secrets in `.env.local`, then run `pnpm deploy`. Alchemy provisions the D1 database, the R2 media bucket, the API Worker, and the web site. See [docs/architecture.md](docs/architecture.md) for the tenant and media model.

## Layout

- `apps/web` — Effect UI app with StyleX components
- `apps/api` — web-standard Worker with tenant-aware routes and Better Auth
- `packages/domain` — branded models, XState machines, TLA+ specs, Vitest conformance tests
- `packages/ui` — shared StyleX styles
- `tests` — Playwright end-to-end flow

## Screenshots

Workspace projects:

![Workspace projects](artifacts/ui/fluid-after-shim.png)

Issue list:

![Issue list](artifacts/ui/fluid-list.png)

Issue board:

![Issue board](artifacts/ui/browse-issue-board.png)

Issue detail:

![Issue detail](artifacts/ui/browse-issue-detail.png)

Board drag and drop:

![Board drag and drop](artifacts/ui/drag-verified.png)

## Fluid Functionalism

The Fluid, Bklit charts, and Ramka sources live under `apps/web/src/vendor/effect-ui`. They come from the verified preview cohort pinned in `pnpm-workspace.yaml`. The app renders with a native Effect UI host and keeps accepted values in the parent component.

Stylex is the only styling system. `apps/web/src/vendor/stylex-shim.ts` maps the utility tokens used by the vendored sources to StyleX classes, and the app passes explicit StyleX classes to vendored controls where needed. Tailwind CSS is intentionally not installed or used.

## Design reference

The visual target is Plane. Measured tokens and screen descriptions are in [docs/plane-design-spec.md](docs/plane-design-spec.md). Our screenshots are in `artifacts/ui/`.
