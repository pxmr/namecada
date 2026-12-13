# TODO

Working notes for changes that are agreed but not made. Anything that grows past
a paragraph belongs in the issue tracker.

## Surfaces

- **No browser page for now.** `npm run cors` measured 110 of the 520 checked
  sources as readable from a page (3 more need a preflight, 14 DNS rows need
  DoH). That is not enough to justify a second engine. The site's checker slot
  stays empty; re-run the audit if the ceiling could have changed.
- **Decide whether to ship the extension prototype.** `apps/extension` checks
  the 451 status-only sources from the generated table, with no server and no
  duplicated rules. Shipping needs scoped host permissions (the prototype asks
  for all hosts because redirects cross domains), a store listing, a Firefox
  manifest, DoH for the 14 DNS rows and the 21 RDAP domains. See
  [Extension](extension.md).

## Desktop release

- **Add the updater secret and dry-run the matrix.** The private half of
  `~/.config/namecada/updater.key` belongs in the `TAURI_SIGNING_PRIVATE_KEY`
  secret; without it the workflow fails on purpose. Then run **Desktop** from
  the Actions tab on `main` (`workflow_dispatch`): it builds Linux, macOS and
  Windows and skips `publish`. The checklist is in
  [Distribution](distribution.md#dry-run).
- **Sign the macOS build.** Notarization needs the Apple Developer Program
  ($99/year) and the `APPLE_*` secrets. Until then the workflow ad-hoc signs
  and Gatekeeper still asks the user to bypass it.
- **Sign the Windows build.** SmartScreen warns about the unknown publisher.
  SignPath is free for open source; Azure Trusted Signing is the paid route.
- **Stable asset aliases.** Upload `namecada-universal.apk` and
  `namecada-arm64-v8a.apk` (plus `.sha256`) with every release, then point the
  site at `releases/latest/download/<name>` and drop the build-time redirect
  resolution and the `release: published` site rebuild.

## Distribution

- **Winget and Homebrew.** Thin wrappers over the release assets. Do them after
  signing so they do not amplify the unsigned warning.

## Sources

- **Promote the next keyless source.** `npm run probe` lists the candidates;
  one more source is worth more than another surface.

- **Capture a Discord fixture.** The adapter is only exercised against
  hand-written payloads, so a shape change would not show up: `npm run capture
  -- google --source discord` and the same for `zzqxnvcx` would replay both
  branches for real. It needs an IP that is not in the signup endpoint's
  cooldown. A fixture pins the response shape only, not the route — that route
  is undocumented and moved once already (`unique-username/unique-usernames`
  now 404s), so re-probe Discord by hand when its signup flow changes.
