# Surfaces

The north star: one checker, reachable from wherever the user is, with no
backend required for the browser to be useful. Checks run in Rust; what varies
by surface is what the network allows the client to ask.

## Capabilities

A surface is a set of network abilities, not a product name. A provider
declares what its request needs; a client declares what it can provide, and
availability is `requires ⊆ provides`.

| capability | web page | extension | app |
| --- | --- | --- | --- |
| CORS-open JSON or XML API | yes | yes | yes |
| non-CORS status, body and headers | no | yes | yes |
| own `User-Agent` / `Accept` | no | mostly¹ | yes |
| redirect chain and `Location` | no | yes | yes |
| DNS | no (DoH only) | Firefox native, Chrome via DoH | system resolver |
| durable cache, long scans | no | partial | yes |

¹ Chrome's `declarativeNetRequest.modifyHeaders` can set `User-Agent`, and
Firefox allows blocking `webRequest` with host permissions. Neither is a
guarantee: other header and TLS differences remain.

The web page is the floor, not a separate product: it checks what a page can
reach (CORS-open APIs, and DNS once a DoH resolver lands) and says so plainly
about the rest.

## Measured ceiling

`npm run cors` runs each provider's real request with an `Origin` header. On
2026-12-28, across the 520 checked sources:

| verdict | count |
| --- | --- |
| readable from a browser | 112 |
| needs a preflight (not simulated) | 3 |
| blocked (a hop has no CORS header) | 387 |
| transport error | 4 |
| DNS (readable via DoH) | 14 |

Roughly a fifth of the catalogue, and the blocked rows are the wildcard hosts
and bot-walled sites the app exists for. The readable count includes two
browser-only status variants (GitHub's users API and X's oEmbed profile check)
where the app's claimability endpoint has no CORS headers. The site runs the
browser-safe subset of the shared declarative rules over CORS-readable
providers as well.

That is enough for a limited web checker, and not for a full one. The web
checker at `/check/` runs the status table, RDAP domains, the two browser-only
status variants and the 12 CORS-readable declarative rule providers: 112 of the
520 checked sources (77 status + 21 domains + 2 browser variants + 12 rules).
The blocked rows are the wildcard hosts and bot-walled sites the app exists
for. The page keeps the remaining 408 checked sources in the results list with
a `Needs app` status and app/extension links instead of dropping them from the
report, and defaults the source filter to the shared `Popular` preset
(`essentials`) used by the app. It scans only the selected source scope on
demand, then fetches newly selected categories or groups lazily. The
extension is different: host permissions bypass CORS, and the tables are data,
so one generic executor covers every source without restating a rule in another
language. The extension in `apps/extension` checks all 520 sources via
generated status/RDAP/DNS tables and shared declarative rules.

## Requirements, not per-surface source lists

Do not write "web: no, extension: yes" per source. Add one requirement set per
provider (`cors`, `raw-http`, `headers`, `redirects`, `dns`) and derive the
rest. Three hand-maintained tables would drift the moment a host changes its
CORS policy; one requirement set plus one capability set per client cannot.

`checked` stops being global. The manifest carries each source's requirements,
the client filters by its own capability set, and the registry stats report the
split for the surface that asked. A local web scan uses the same matrix as the
engine, so both transports agree.

## Two absences, and provenance

Today a row is either checked or "not checked" (`SourceEvent::checked`,
`note`). The ladder needs two absences:

- **not checked** - no provider anywhere (keyed, bot-walled, dead). Keep the
  existing `note`; this is a property of the source.
- **not here** - a provider exists, this client cannot reach it. Show the
  reason and a call to action with a count ("12 sources need the extension").
  This is a property of the client, and it is derived.

Results also carry provenance: which surface produced the verdict (`via`) and
when. A browser request has a different IP, TLS fingerprint and user agent from
the app, so the same source can legitimately answer differently. Rules:

- the web tier only claims verdicts that do not depend on the caller;
- environment-sensitive rows are labelled, never silently mixed;
- caches stay keyed `provider:label` but are tagged with the surface that
  produced them, and are never imported across surfaces.

## Order

0. **Measure the ceiling.** Done: `npm run cors` and the table above.
1. **Web page.** Live at `/check/` at 112 of 520 (status, RDAP, browser
   variants and CORS-readable rules). Re-run `npm run cors` when the ceiling
   might have moved.
2. **Extension.** The extension in `apps/extension` executes the generated
   status, RDAP and DNS tables plus the shared declarative provider rules and
   covers all 520 sources in Chrome and Firefox MV3 builds. Next steps: store
   uploads.
3. **Optional API.** The `serve` binary plus CORS, if full web access without
   an extension becomes the priority. It costs operations, which is the trade.
4. **Capability flags and provenance.** Only when a surface needs "not here";
   today the app is the only full client and the extension is a separate
   browser tool.

The site checks the readable subset at `/check/`, one page per surface, and the
legal pages. The report names what it cannot check instead of hiding it.

The app stays the answer on mobile: Chrome Android has no extensions, Firefox
Android a subset, and iOS Safari extensions cannot resolve DNS or run a long
background scan.

## Non-goals

- No per-surface source tables, and no duplicated provider rules in
  TypeScript.
- No headless-browser tier: slow, brittle and bot-blocked (`sources.md`).
