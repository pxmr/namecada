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

## Chrome Web Store listing

Build and package for upload (the ZIP contains `manifest.json` at its root):

```sh
npm run extension:build
(cd apps/extension/dist && zip -qr ../namecada-extension-0.1.0.zip .)
```

Store assets live in `apps/extension/store/`; the 1280x800 screenshot is
`screenshot-1280x800.png`. The extension icon is the 128x128 PNG already in
the package.

Dashboard fields:

- Name: Namecada
- Summary: Check a name across status-only sources from your browser.
- Category: Productivity
- Language: English
- Privacy policy URL: `https://namecada.com/privacy`
- Single purpose: check whether one name exists across status-only username,
  package registry and web profile sources.
- Description:

  > Check whether a name exists across 451 status-only sources — usernames,
  > package registries and web profiles — directly from Chrome. Enter one name
  > and the extension queries each source from your browser, then shows
  > available, taken, unknown or invalid. No account and no Namecada server:
  > requests go straight to the sources with no cookies or referrer, and
  > nothing is sent to Namecada. The extension does not read or modify pages.
  > The desktop app adds custom providers, RDAP domains and checks the browser
  > cannot reach; see namecada.com/download.

Permission justification:

> Host permissions are used only to send one GET request from the extension
> page to each status-only source endpoint in the generated table (451
> sources) and follow redirects to the source's canonical host. Per-name hosts
> (for example `*.blogspot.com`, `*.substack.com`) are wildcarded because the
> hostname contains the checked name. There are no content scripts; the
> extension does not read or modify browsing activity. It sends no cookies or
> referrer and sends nothing to Namecada. Removing a host breaks that source's
> check.

Privacy tab notes:

- The extension sends the entered name only to the third-party sources being
  checked; it sends nothing to the developer and stores no history.
- It uses no cookies, no referrer and no analytics.
- The site privacy notice at `/privacy` covers the extension.

## Limits

- Chrome first. Firefox needs the background page form of MV3; Safari is a
  separate port.
- Status-only verdicts: a 403, 429, timeout or bot wall reads `unknown`.
- The browser's own user agent and IP are used, so bot-walled sources can
  differ from the app.
- Not yet published; sideloading is a developer-mode flow.
- Store releases bring the update path; until then the version is fixed at
  `0.1.0`.
