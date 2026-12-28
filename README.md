# Namecada

**Namecada is an open-source name availability checker that checks domains, usernames, package registries and Web3 names in one pass, with no account required.** Checks run on your device: the app, CLI and local-first MCP server use one Rust core that talks directly to each source, with no Namecada server in between.

[Website](https://namecada.com/) · [Source catalogue](https://namecada.com/sources) · [Guides](https://namecada.com/guides) · [MCP server](https://namecada.com/mcp) · [Privacy](https://namecada.com/privacy)

A name availability report across 21 domain TLDs, usernames, package registries and Web3 naming systems, checked in one pass by a single Rust core that streams each verdict into the page as it lands. Input is taken as-is: a source that cannot hold the name reports `invalid` rather than checking a different one.

![The report for "acema": every source listed with its verdict](docs/report.png)

**Coverage baseline (28 Dec 2026):** 580 listed namespaces, 520 checked providers, 450 status-only specs + 2 browser-only status variants + 21 RDAP TLD endpoints, 112 sources checkable in the web checker, 112 browser-readable providers in the CORS audit. Counts are derived from `fixtures/`; see the [source coverage report](https://namecada.com/research/source-coverage-2026).

- **Honest verdicts:** `available`, `taken`, `unknown` (never cached) and `invalid` (cannot exist there as typed).
- **On-device:** the app runs the Rust core locally and talks directly to each source; no account and no Namecada server in between.
- **Privacy:** no cookies or advertising trackers. The site uses self-hosted, cookieless, aggregate Umami analytics that excludes query strings and never receives checked names. See the [privacy notice](https://namecada.com/privacy).
- **Open source:** MIT OR Apache-2.0.

## Surfaces

- `namecada.com`: static SvelteKit site: landing/search, four category hubs (domains, usernames, packages, Web3), the source catalogue with curated source pages, comparisons, guides, fixture-derived research, press/legal pages and the local-first MCP docs. Prerendered to static files; the web checker runs the CORS-readable subset (112 of 520).
- Android: signed APK releases on the [releases page](https://github.com/pxmr/namecada/releases) (v0.9.1, 9 Dec 2026); no iOS build.
- Desktop: Tauri shell in `apps/desktop`; installers are published through the desktop workflow as builds ship. See [`docs/distribution.md`](docs/distribution.md).
- Chrome and Firefox extension: generated MV3 checker covering all 520 checked sources with shared declarative provider rules; store releases are being prepared. See [`docs/extension.md`](docs/extension.md).
- Local-first MCP server: `namecada-mcp` (stdio JSON-RPC) exposes `check_name`, `list_sources`, `get_source` to assistants and coding agents; docs at `/mcp`.

## Documentation

- [Sources](docs/sources.md): every source, the request it makes and the rule behind its verdict.
- [Architecture](docs/architecture.md): engine, adapters, caching, fixtures and how to add a source.
- [Surfaces](docs/surfaces.md): the capability ladder from web page to extension to app, and the optional API.
- [Browser extension](docs/extension.md): the Chrome/Firefox MV3 build and how to load it.
- [Platform backlog](docs/platforms.md): candidates and per-source notes.
- [Android setup](docs/android.md): SDK, NDK and Rust target for the mobile build.
- [Distribution](docs/distribution.md): tagged releases, the signing key and the store listings.
- [TODO](docs/TODO.md): agreed changes that are not made yet.

## Development

Rust commands need `cargo` on `PATH` (rustup; `rust-toolchain.toml` pins stable).

```sh
npm install                  # installs the web workspace and git hooks
npm --prefix apps/site install
npm run dev                  # app + site dev servers
npm run app:dev              # app: Vite plus the development server
npm run verify               # check, test, lint, cargo fmt/clippy/test
npm run site:build           # build the static site into apps/site/build
npm run site:preview         # preview the built site at http://127.0.0.1:4173
npm run site:check           # site typecheck + SEO checks against an existing build
npm run site:verify          # site typecheck + build + SEO/schema/sitemap/internal-link checks
```

Run the local-first MCP server after building the workspace:

```sh
cargo run -p namecada --bin namecada-mcp
```

MCP clients launch it over stdio; example configuration and tool docs are at [namecada.com/mcp](https://namecada.com/mcp). It runs checks directly from your machine and has no Namecada backend.

The site uses TypeScript and `#lib/*` imports to `apps/site/src/lib/`; source pages, hubs, guides, comparisons and research are generated at build time from the fixtures plus curated copy in `apps/site/src/content/*.json`. The build refuses to pass if titles, canonicals, H1s, JSON-LD, sitemap, robots or internal links drift (`apps/site/scripts/check-seo.ts`). The site uses `trailingSlash: 'never'`, apex canonical URLs and `noindex` on `/check`; `app.namecada.com` is kept out of the index when deployed.

Desktop: `npm run tauri:dev` and `npm run tauri:build`. The full command list and the dev-server/proxy modes live in [Architecture](docs/architecture.md#development).

## Contributing

Read [CONTRIBUTING.md](CONTRIBUTING.md). Run `npm run verify` and `npm run site:verify` before opening a PR; commits follow Conventional Commits (`type(scope): summary`). Security reports: see [SECURITY.md](SECURITY.md).

## License

MIT OR Apache-2.0, at your option. See [LICENSE-MIT](LICENSE-MIT) and [LICENSE-APACHE](LICENSE-APACHE).
