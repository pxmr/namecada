# Browser extension prototype

A Chrome MV3 TypeScript extension that checks the status-only sources from the
browser, without a server. It exists to test the one browser surface the CORS audit did
not rule out: an extension with host permissions can read the responses a page
cannot.

## Coverage

`npm run specs` exports the status table from Rust, and the extension executes
it generically: one `fetch`, then the code map. That covers **451 of the 520**
checked sources with no duplicated provider rules. The 56 custom providers and
the 14 DNS sources need the app; RDAP domains and DoH are the obvious next
additions if this ships.

## Build and load

```sh
npm install                 # once
npm run extension:build     # compile and write apps/extension/dist
npm run extension:check     # tsc typecheck only
```

Then `chrome://extensions` → enable Developer mode → **Load unpacked** →
`apps/extension/dist`. The toolbar button opens the checker in a tab; a popup
would close and abort a scan.

`npm run specs` only needs re-running when the status table changes (a new
status source or a changed code map); a core test fails when it drifts.

## Permissions

The prototype asks for `<all_urls>`: the status requests redirect across hosts
(`www.`, canonical domains), and a scoped list would silently turn those hops
into permission failures. A shipping build would scope the permission to the
request and redirect hosts and justify it in the listing. The extension sends
no cookies, no referrer, and no data to Namecada.

## Limits

- Chrome first. Firefox needs the background page form of MV3; Safari is a
  separate port.
- Status-only verdicts: a 403, 429, timeout or bot wall reads `unknown`.
- The browser's own user agent and IP are used, so bot-walled sources can
  differ from the app.
- No store listing; sideloading is a developer-mode flow.
- There is no update path yet; the extension version is fixed at `0.1.0`.
