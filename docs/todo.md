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
