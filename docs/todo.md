# TODO

Working notes for changes that are agreed but not made. Anything that grows past
a paragraph belongs in the issue tracker.

## Sources

- **Capture a Discord fixture.** The adapter is only exercised against
  hand-written payloads, so a shape change would not show up: `npm run capture
  -- google --source discord` and the same for `zzqxnvcx` would replay both
  branches for real. It needs an IP that is not in the signup endpoint's
  cooldown. A fixture pins the response shape only, not the route — that route
  is undocumented and moved once already (`unique-username/unique-usernames`
  now 404s), so re-probe Discord by hand when its signup flow changes.

## Source picker

- **Sort the TLD rows by their bare name.** `orderSources` groups
  punctuation-led rows after letters and digits, so `.ai`, `.app` and `.com`
  land after `Z`. The dot should be ignored for the comparison only — `.ai`
  sorts as `ai`, `.app` as `app` — so the list reads as one A–Z sequence and the
  TLD rows sit among the letters instead of in a block at the end. The display
  keeps the dot. `groupOf` and `byName` in
  `apps/web/src/lib/source-search.ts` hold the current three-group rule, and
  `source-search.test.ts` pins it.
