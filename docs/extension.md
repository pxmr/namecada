# Chrome extension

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

`npm run extension:build` scopes `host_permissions` to the exact status request
hosts in the generated table, wildcard subdomains for per-name hosts
(`https://name.blogspot.com` and friends), and the redirect targets observed
in the fixtures plus a live smoke check. Redirect hops are kept in
`REDIRECT_HOSTS` in `apps/extension/scripts/build.ts`; extend that list when a
source starts redirecting to a new host. The extension sends no cookies, no
referrer, and no data to Namecada.

## Limits

- Chrome first. Firefox needs the background page form of MV3; Safari is a
  separate port.
- Status-only verdicts: a 403, 429, timeout or bot wall reads `unknown`.
- The browser's own user agent and IP are used, so bot-walled sources can
  differ from the app.
- Not yet published; sideloading is a developer-mode flow.
- Store releases bring the update path; until then the version is fixed at
  `0.1.0`.
