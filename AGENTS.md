# AGENTS.md

Guidance for agents working in this repo. See `docs/architecture.md` for
architecture and `docs/sources.md` for the source catalogue; this file covers
commands and conventions.

The public product has two hosts: `namecada.com` is the indexable site and
`app.namecada.com` is the web app. They are separate deployables in one
repository; see `docs/architecture.md#hosts`.

## Layout

- `apps/web/` - Svelte 5 + Vite + Tailwind + shadcn-svelte app. A thin client of the
  server (streams `POST /v1/check` NDJSON events:
  `manifest` → `result`* → `done`). The UI depends on the `CheckClient` seam in
  `src/lib/api.ts`; `httpCheckClient` is the development adapter.
- `packages/core/` - the engine: the `Provider`/`Transport` contracts, the
  status/custom/DNS adapters, the engine, cache, HTTP transport, shared stream
  events (`events.rs`), the live registry (`registry.rs`), and fixture replay.
- `apps/cli/` - the `namecada` crate: the `serve`, `capture` and `probe`
  binaries. It and `packages/core` form the root Cargo workspace.
- `apps/desktop/src-tauri/` - the desktop shell. It builds the same registry via
  `live_providers` and streams `events.rs` shapes over an IPC channel from the
  `check` command; it has its own Cargo workspace (Tauri's `src-tauri` layout)
  and is driven by `apps/desktop/package.json`.
- `apps/site/` - the SvelteKit site served at `namecada.com`: a landing page
  with the browser checker on `/check/`, one page per surface (Android, Linux,
  macOS, Windows, extension), a downloads index, an about page, a privacy
  page and a legal notice. `adapter-static` prerenders every route into
  `apps/site/build`; the client router handles navigation after the first
  load. Page data comes from `fixtures/` (inventory, status specs, CORS audit)
  and curated editorial copy lives in `apps/site/src/content/*.json`; the
  modules in `apps/site/src/lib/` keep only page rendering and routing logic.
  The site is TypeScript (`npm --prefix apps/site run check`).
  `npm run inventory` and `npm run specs` refresh the generated files and a
  core test fails on drift.
  Its own package with its own lockfile (`npm --prefix apps/site install`),
  deliberately outside the root workspace so the image build stays small. No
  backend: the product is the app, and checks run on the device.
- `apps/extension/` - Chrome and Firefox MV3 TypeScript extension for the
  generated status, RDAP and DNS sources. It is generated from `fixtures/` and
  executes `fixtures/status-specs.json` generically; no per-provider rule is
  restated in extension code. See `docs/extension.md`.
- `fixtures/` - captured source inventory plus raw HTTP snapshots. These are a
  frozen parity oracle; `npm run capture` records new ones. See
  `fixtures/README.md`.
- `docs/sources.md` - every checked source with its request and verdict rule.
- `docs/architecture.md` - engine, adapters, caching, fixtures, adding a source.
- `docs/platforms.md` - the full source catalogue and per-source notes.

## Commands

Install the root once (also wires git hooks): `npm install`. The site has its
own lockfile; `npm run dev`, `npm run build` and the `site:*` scripts also need
`npm --prefix apps/site install`.

Root scripts (run from the repo root). Bare commands cover both hosts or the
whole repo; `app:*` targets the web app, `site:*` targets `namecada.com`.

| Command | Does |
| --- | --- |
| `npm run dev` | app and site dev servers, concurrently (`app:dev` + `site:dev`) |
| `npm run app:dev` | Vite dev server **and** the Rust development server, concurrently |
| `npm run app:dev:web` | Vite only |
| `npm run app:dev:host` | Proxied mode: fixed web port `5220` for the local dev proxy and phone |
| `npm run app:build` / `npm run app:preview` | App production build / preview |
| `npm run app:test` | Vitest (web) |
| `npm run app:check` | svelte-check + tsc |
| `npm run app:lint` | prettier --check + eslint |
| `npm run app:format` | prettier --write (web) |
| `npm run build` | app and site production builds |
| `npm run format` | app prettier --write + cargo fmt |
| `npm run verify` | app check/test/lint + extension build + Rust fmt/clippy/test |
| `npm run rust:test` | `cargo test` for the Rust workspace |
| `npm run rust:fmt:check` | Rust formatting check |
| `npm run rust:clippy` | Rust lints |
| `npm run rust:build` | release build of the Rust binary |
| `npm run rust:serve` | run the Rust NDJSON server on `127.0.0.1:8080` |
| `npm run probe` | live-probe the sources that have no provider, sorted into differs / challenge / blocked / keyed / shell / dead (on demand; `--save`/`--diff` keep a local history; promotes nothing) |
| `npm run capture` | run providers live and write their fixtures (`npm run capture -- <label> --source <id>`) |
| `npm run inventory` | regenerate `fixtures/inventory.json`, the provider ids the site reads |
| `npm run cors` | live-check which providers a browser could read (CORS headers + DoH); promotes nothing |
| `npm run specs` | regenerate `fixtures/status-specs.json`, the table the extension executes |
| `npm run extension:build` | build the Chrome extension into `apps/extension/dist` |
| `npm run extension:build:firefox` | build the Firefox extension into `apps/extension/dist-firefox` |
| `npm run extension:check` | typecheck the extension source |
| `npm run extension:validate` | validate both built manifests, files, counts and host permissions |
| `npm run extension:package` | validate and write Chrome/Firefox ZIP packages |
| `npm run deps:check` | list outdated npm packages and Cargo crates (`cargo update --dry-run`) |
| `npm run deps:audit` | audit shipped npm deps and both Cargo lockfiles (needs `cargo-audit`) |
| `npm run tauri:dev` | Vite dev server plus the Tauri window (real IPC, no `serve`) |
| `npm run tauri:build` | bundle the desktop app |
| `npm run site:dev` | site dev server with hot reload on port `5222` |
| `npm run site:dev:host` | proxied site mode: loopback `5222` for the dev proxy |
| `npm run site:build` | build `apps/site/build` (the image's only input) |
| `npm run site:preview` | preview the built site at `http://127.0.0.1:4173` (run after `site:build`) |
| `npm run site:check` | typecheck the site, then run its build-time SEO checks |
| `npm run site:verify` | typecheck, build and run the site's SEO checks from a clean build |

Rust scripts require `cargo` on `PATH` (rustup, then a new shell or
`source "$HOME/.cargo/env"`); `rust-toolchain.toml` pins the stable toolchain.

Node scripts need Node 26 (`.nvmrc`); `devEngines.runtime` in `package.json`
makes `npm install` fail on any other version, and `engines` stays a `>=24`
floor. Bump both when the LTS line moves, and let `@types/node` follow.

Run `npm run verify` (the canonical check) before finishing. The app calls
`/v1` on its own origin; Vite proxies that to the development server on `:8080`. `serve` is
a development/CLI harness; the packaged app is Tauri and calls `core` directly
through the `CheckClient` seam.

CI splits that into three jobs in `.github/workflows/ci.yml`: `verify`
(`verify:ci`, which skips the desktop crate), `desktop` (fmt and clippy for
`apps/desktop/src-tauri`, with the GTK/WebKitGTK headers installed) and `audit`
(`cargo audit` over both lockfiles, `npm audit --omit=dev` for the root and the
site). Dependencies are maintained locally: `npm run deps:check` lists outdated
packages across both npm trees and both Cargo workspaces, and `npm run
deps:audit` runs the same advisory checks as CI. Bump, verify and commit by
hand; workflow actions stay pinned to SHAs and are updated the same way.

Releases are separate workflows: `android.yml` and `desktop.yml` on a `v*` tag,
and `site.yml` on pushes to `main`. The site links stable
`releases/latest/download` aliases, so it does not rebuild on release. See
`docs/distribution.md`.

## Web platform

- **Browser support** - target modern evergreen browsers
  (**Baseline Widely available**). Features that are not Baseline widely
  available need a deliberate fallback or must be skipped; do not assume a
  custom browser policy that the repo has not documented. Baseline 2026-era
  CSS such as `oklch()`, `color-mix()`, `:has()`, `clamp()` and
  `text-wrap: balance` is used already.
- **Modern Web Guidance** - for web UI, CSS layout/animation or client-side JS
  changes, search and retrieve the relevant guide with the
  `modern-web-guidance` skill/CLI (`search` then `retrieve`) before writing an
  ad-hoc solution. The guides are vanilla HTML/CSS/JS; adapt them to
  SvelteKit/Svelte without dropping the modern platform feature. Do not run
  `legacy-scan` for a targeted feature; use it only for broad modernization.
- **Progressive enhancement** - site pages are prerendered static HTML and
  must remain usable before hydration; JS enhances navigation and the checker.
  The search form keeps a real GET fallback. Guard `window`/`HTMLElement` in
  SSR code and load any polyfill client-side; never copy files from
  `node_modules`.
- **Fallbacks and polyfills** - prefer lightweight, case-specific fallbacks
  (<50 LOC) or conditionally loaded polyfills over heavy third-party bundles
  or legacy libraries. No polyfills are currently needed; revisit only when a
  feature is required and below the Baseline target.
- **Core Web Vitals** - target the 75th percentile of real page loads
  (mobile and desktop): LCP `<= 2.5s`, INP `<= 200ms`, CLS `<= 0.1`. Keep
  pages prerendered and lightweight so the lab baseline stays green; use
  Lighthouse/DevTools for LCP/CLS and TBT (the lab proxy for INP), and treat
  lab runs as no substitute for field data. The self-hosted Umami script has
  its built-in performance tracker enabled (`data-performance="true"`):
  aggregate TTFB/FCP/LCP/CLS/INP/duration via cookieless `fetch(keepalive)`
  with no persistent visitor ID, DNT respected, and query strings/checked
  names excluded; keep `/privacy` in sync if this payload changes.
- **Accessibility** - use native HTML controls and landmarks; preserve labels,
  `aria-*` state, keyboard operation, `:focus-visible` and
  `prefers-reduced-motion`. Keep the skip-to-main-content link and the single
  `<main id="main-content">` per page. For reusable components, generate
  per-instance IDs rather than global fixed IDs. Run contrast/axe checks when
  touching colours or controls.
- **Browser/CSP/CORS quirks** - the site is static and self-hosted with a
  hashed-script CSP; `style-src` permits `'unsafe-inline'` only as documented
  for SvelteKit/announcer inline styles, so prefer stylesheet classes to new
  inline styles and avoid new inline scripts. Only the self-hosted analytics
  host (`stats.unrom.com`) is allowed as a script/connect origin; fonts and
  assets are self-hosted. The browser checker is limited by source CORS (112
  checkable sources in the current audit; the app covers all 520), so do not
  imply browser parity with the app. Dark mode uses `color-scheme` and
  `prefers-color-scheme`; `forced-colors`/`prefers-contrast` have not been
  specifically audited yet.
- **Quirks to keep in mind** - `user-select: none` is reserved for the
  wordmark and UI pills, not prose/inputs; homepage footer definition stays
  selectable. Modern guidance notes platform limits such as `fetchLater()`
  payload quotas and macOS scrollbar behaviour; document new ones in this
  section when encountered.

## Conventions

- **Commits** - Conventional Commits: `type(scope): summary`. Scopes are `web`,
  `rust`, or `root`. Hooks are not pushed; only commit when asked.
- **Formatting** - Rust uses `cargo fmt`, run via `npm run format` or
  `npm run rust:fmt`. The repo uses **prettier** (`useTabs: true`, single quotes,
  no trailing comma, printWidth 100, set once in the root `prettier.config.js`).
  `apps/web/prettier.config.js` imports that base and adds the Svelte and
  Tailwind plugins (the latter sorts classes). The Markdown in `README.md`,
  `AGENTS.md` and `docs/` is hand-wrapped at 80 columns and listed in
  `.prettierignore`; never run prettier's markdown pass over it. Husky's
  `pre-commit` hook runs lint-staged, which prettifies + eslint-fixes staged web
  files and cargo-fmts Rust files.
- **Provider HTTP** - adapters live under `packages/core/src/adapters/`, one module
  per shape: `status.rs` (request template plus a `CodeMap`), `rules.rs` +
  `provider-specs.json` (declarative custom JSON/API/HTML providers executed by
  Rust and the extension), `domains.rs` (RDAP), `dns.rs` (wildcard subdomains).
  Request helpers live in `adapters/shared.rs` and the id → check table in
  `adapters/spec.rs`. Use the shared `Transport` seam; never call the HTTP client
  from a provider directly.
- **Status** - a `Check` maps a response to `available` / `taken` / `unknown`;
the engine adds `invalid` when the name cannot exist on a source.
  `unknown` is never cached, so transient failures self-heal. Match the
  documented semantics in the README (domain rows report registry state, handle
  rows mean "the name exists").
- **Keyed sources** - intentionally omitted for now. Do not add a row, request,
  or cache entry for a credential-gated source. If they return, keep secrets in
  request headers only and out of results, logs, and tests.

## Adding a source

Run `npm run probe` first: it live-checks every source that has no provider and
flags the ones that now return a real signal. Promoting one is still manual.

1. Add the metadata to `fixtures/sources.json`: `id`, `platform`,
   `platformName`, `nameTemplate`, `urlTemplate`, `paid`, `minLength`,
   `maxLength`, `keyed`. Add `note` when the row has no provider: it is the
   short reason the app shows beside "not checked". Record where
   `minLength`/`maxLength` come from in
   `docs/platforms.md` (a documented rule with a link, or "determined
   empirically") - never guess a limit. Mark `caseSensitive: true` only when
   the source's namespace is case-sensitive (CPAN); everything else folds to
   lowercase. A deferred/manual source stops here: with no provider
   it is listed as "not checked" automatically (`checked` is derived, never
   stored).
2. Implement the check in `packages/core`:
   - status-only → `adapters/status.rs` spec table;
   - custom JSON/API/HTML providers → `adapters/provider-specs.json` rules
     (shared by Rust `adapters/rules.rs` and the browser extension);
   - RDAP → `adapters/domains.rs`; DNS → `adapters/dns.rs` host table.
3. Map the response to `available` / `taken` / `unknown`. Return `unknown` on an
   ambiguous or unparseable body, never a transport error.
4. Add a unit test or fixture. Status/custom providers are compared in
   `packages/core/tests/parity.rs`; DNS uses a fake resolver.
5. Run `npm run inventory` to refresh `fixtures/inventory.json` (the site marks
   a row "checked" from it, and a core test fails when it drifts). If the
   source is status-only, also run `npm run specs` for the extension table;
   for a declarative rule run `npm run extension:validate` after building.
   Then add the source row to `docs/sources.md` and `docs/platforms.md` and run
   `npm run verify` - the tree must stay green.
