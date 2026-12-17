// Curated, human-reviewed copy for the initial indexable source pages.
// Every page combines this unique copy with the verified fixture metadata.
// Add a source only after checking its rules against the current source and
// writing a real, specific summary/rules/method/caveats block.

export const SOURCE_COPY = [
	// --- Domains (RDAP) ---
	{
		sourceId: `domain.com`,
		h1: `.com domain availability checker`,
		summary: `Check a .com name through Verisign RDAP: a registry record means registered, no record means free. Know the registrability caveats.`,
		rules: `A .com label is 1–63 characters of letters, digits and hyphens, cannot begin or end with a hyphen, and is case-insensitive. Internationalised names are handled by the registry as punycode; the ASCII label is what this checker validates.`,
		method: `Namecada asks the Verisign .com RDAP service for the domain record. HTTP 200 with a registry record is reported as taken; HTTP 404 (no record) is reported as available.`,
		caveats: `“Available” means the registry has no record, not that registration is cheap or guaranteed: a name may be reserved, premium-priced or in a special status. “Taken” can include a domain for sale or an expired name in redemption. Confirm price and status at a registrar before committing.`
	},
	{
		sourceId: `domain.io`,
		h1: `.io domain availability checker`,
		summary: `Check a .io domain through Identity Digital RDAP and see whether the registry has a record. Popular with software and developer projects.`,
		rules: `Standard ASCII .io labels use letters, digits and hyphens, cannot start or end with a hyphen, and are case-insensitive. The label length limit is 63 characters per label.`,
		method: `Namecada queries the .io RDAP endpoint used by Identity Digital. A record (200) is reported taken; no record (404) is reported available.`,
		caveats: `The .io namespace has many premium and reserved names, so a registry miss does not mean a standard-price registration. Domain rows show registry state only; re-check at a registrar for pricing, holds and renewal terms.`
	},
	{
		sourceId: `domain.ai`,
		h1: `.ai domain availability checker`,
		summary: `Check an .ai name through Registry RDAP. The .ai country domain is popular with AI products, and premium pricing is common.`,
		rules: `.ai labels use letters, digits and hyphens (no leading/trailing hyphen) and are case-insensitive, up to 63 characters. Registry policy and pricing determine what can actually be registered.`,
		method: `Namecada queries the Identity Digital .ai RDAP endpoint. An existing record returns 200 and is reported taken; a 404 is reported available.`,
		caveats: `.ai has many reserved/premium names and stronger demand than most country TLDs. “Available” is a registry signal, not a price quote. Check the registrar's premium tier and renewal price before choosing it.`
	},
	{
		sourceId: `domain.dev`,
		h1: `.dev domain availability checker`,
		summary: `Check a .dev domain through Google Registry RDAP. .dev is HSTS-preloaded and needs at least two characters in this checker.`,
		rules: `ASCII .dev labels are letters, digits and hyphens without leading/trailing hyphens; Namecada also rejects labels shorter than two characters. The whole .dev TLD is on the HSTS preload list, so sites must use HTTPS.`,
		method: `Namecada asks the Google Registry .dev RDAP service. HTTP 200 is taken; HTTP 404 is free in the registry.`,
		caveats: `Registry records do not show premium/reserved status or renewal pricing. Expired names can be in redemption, and a taken name may be for sale. Check at a registrar and plan an HTTPS certificate for any .dev site.`
	},
	{
		sourceId: `domain.app`,
		h1: `.app domain availability checker`,
		summary: `Check whether an .app domain is registered using Google Registry RDAP. .app is HTTPS-only and popular for mobile apps.`,
		rules: `.app labels allow letters, digits and interior hyphens, are case-insensitive and are limited to 63 characters. The TLD is HSTS-preloaded and requires HTTPS.`,
		method: `Namecada sends the label to Google Registry RDAP for .app. A 200 registry response is taken; a 404 is available.`,
		caveats: `Reserved, premium and expired-in-redemption names can look different from the registrar's checkout. Registry state is not registrability or price; confirm at the registrar.`
	},
	{
		sourceId: `domain.org`,
		h1: `.org domain availability checker`,
		summary: `Check an .org name through Public Interest Registry RDAP. Find out whether a registry record exists before checking registrar pricing.`,
		rules: `Standard .org labels use letters, digits and hyphens, cannot start or end with a hyphen, and are case-insensitive. The label limit is 63 characters.`,
		method: `Namecada queries the Public Interest Registry RDAP endpoint for .org. HTTP 200 means a record is registered (taken); HTTP 404 means no record was found (available).`,
		caveats: `.org has reserved strings and premium registrations; registry availability does not confirm standard pricing. As with all domains, a taken row can be a sale listing or an expiring name.`
	},
	{
		sourceId: `domain.net`,
		h1: `.net domain availability checker`,
		summary: `Check a .net domain through Verisign RDAP. Useful when the .com is taken and you want a long-lived alternative extension.`,
		rules: `.net labels are 1–63 letters, digits and hyphens, with no leading/trailing hyphen, and are case-insensitive. DNS names are handled in lowercase even if you type capitals.`,
		method: `Namecada requests the Verisign .net RDAP record for the label. A 200 record is taken; a 404 is available.`,
		caveats: `The registry answer only says whether a record exists. Premium names, reservations, renewals and aftermarket sales are registrar-level facts. Confirm those before committing to the name.`
	},
	{
		sourceId: `domain.xyz`,
		h1: `.xyz domain availability checker`,
		summary: `Check a .xyz domain in the CentralNic RDAP registry. A low-cost generic TLD with many premium names to watch for.`,
		rules: `.xyz labels are ASCII letters, digits and hyphens without leading or trailing hyphens, up to 63 characters. Namecada folds your input to lowercase.`,
		method: `Namecada queries the CentralNic .xyz RDAP service. HTTP 200 is a registry record (taken); HTTP 404 means no record (available).`,
		caveats: `Low entry prices often hide higher renewals, and .xyz has a large premium tier. A 404 in RDAP does not guarantee a standard registration price. Check the registrar quote and renewal terms.`
	},

	// --- Package registries ---
	{
		sourceId: `npm`,
		h1: `npm package name availability checker`,
		summary: `Check whether an unscoped npm package name is free on the public registry. A missing registry record is a strong pre-publish signal.`,
		rules: `Unscoped npm package names are lowercase URL-safe strings; Namecada validates the basic character rules and checks the exact unscoped name. Scoped names such as @scope/package are composite and are not checked by this row.`,
		method: `Namecada requests registry.npmjs.org/{name}. HTTP 404 is reported available; HTTP 200 is reported taken.`,
		caveats: `A 404 means the public registry has no package with that name at check time; npm can still reserve names or reject a publish for policy reasons. A taken name may be an old/deprecated package. Check npm publish rules and your npm organisation before publishing.`
	},
	{
		sourceId: `pypi`,
		h1: `PyPI package name availability checker`,
		summary: `Check whether a project name exists on PyPI using its public JSON API. Remember PyPI normalises case and punctuation.`,
		rules: `Namecada checks the label you enter with its standard handle rules and lowercases it. PyPI normalises project names (runs of hyphens, underscores and dots can collide), so check related spellings too.`,
		method: `Namecada requests pypi.org/pypi/{name}/json. HTTP 404 is reported available; HTTP 200 means a project exists and is reported taken.`,
		caveats: `PyPI names are not a trademark or legal clearance, and normalisation means a visually different spelling can already be the same project. A free name can still be refused for abuse/policy reasons; a taken project may be inactive.`
	},
	{
		sourceId: `crates`,
		h1: `crates.io crate name availability checker`,
		summary: `Check whether a Rust crate name is available on crates.io. Crate names are global, case-insensitive and use hyphens or underscores.`,
		rules: `crates.io names are ASCII letters, digits, hyphens and underscores; the registry treats case-insensitively and disallows some spellings that differ only by hyphen/underscore. Namecada follows its per-source character rules.`,
		method: `Namecada requests crates.io/api/v1/crates/{name}. HTTP 404 is reported available; HTTP 200 is reported taken.`,
		caveats: `A crates.io record can be a real crate, a yanked release or a placeholder; the API check is a snapshot. Cargo publishing has additional restrictions (reserved names, trusted publishing and ownership). Confirm in Cargo before reserving a name.`
	},
	{
		sourceId: `nuget`,
		h1: `NuGet package name availability checker`,
		summary: `Check whether a NuGet package ID exists using the flat-container API. Package IDs are case-insensitive in the NuGet ecosystem.`,
		rules: `NuGet IDs use letters, digits, dots and hyphens, typically starting with a letter and following .NET naming guidance. Namecada lowercases the label for the check; the flat-container lookup is exact for that ID.`,
		method: `Namecada requests api.nuget.org/v3-flatcontainer/{name}/index.json. HTTP 200 means a package index exists (taken); HTTP 404 means no package was found (available).`,
		caveats: `NuGet package IDs should not be confused with a claim of trademark or prefix reservation. A missing ID can still be reserved by policy, and a taken ID may belong to a deprecated or private-looking package. Check nuget.org before publishing.`
	},
	{
		sourceId: `rubygems`,
		h1: `RubyGems gem name availability checker`,
		summary: `Check whether a Ruby gem name exists on RubyGems. CORS blocks this check in the browser; the Namecada app performs it.`,
		rules: `Gem names are case-insensitive on RubyGems and typically use letters, digits, hyphens and underscores. RubyGems normalises some punctuation variants; treat similar spellings as potentially conflicting.`,
		method: `Namecada requests rubygems.org/api/v1/gems/{name}.json. HTTP 200 is taken; HTTP 404 is available. The registry does not send CORS headers, so the browser checker marks this source as app-only.`,
		caveats: `A gem record says nothing about ownership quality or whether the maintainer is active. RubyGems has naming guidance and can reject squatting/policy violations. Use the app or rubygems.org to confirm before building a release around it.`
	},
	{
		sourceId: `hex`,
		h1: `Hex package name availability checker`,
		summary: `Check whether an Elixir or Erlang package name is free on Hex. Hex packages and Hex user profiles are separate namespaces.`,
		rules: `Hex package names must be lowercase letters, digits and underscores, at least two characters; they are case-insensitive for practical lookup. This row checks packages, not the separate Hex user namespace (see the source catalogue).`,
		method: `Namecada requests hex.pm/api/packages/{name}. HTTP 404 is reported available; HTTP 200 is reported taken.`,
		caveats: `Hex can reserve names and enforces package ownership; a free package name is not a reservation. The Hex user namespace is checked separately on the full app source list. Verify the package page on hex.pm before publishing.`
	},
	{
		sourceId: `pub`,
		h1: `pub.dev package name availability checker`,
		summary: `Check whether a Dart or Flutter package name is available on pub.dev. Package names use lowercase words separated by underscores.`,
		rules: `pub.dev package names are lowercase ASCII letters, digits and underscores, with a length limit enforced by the registry. Namecada validates its underscore character class and checks the lowercased label.`,
		method: `Namecada requests pub.dev/api/packages/{name}. HTTP 404 is reported available; HTTP 200 is reported taken.`,
		caveats: `A package record may be discontinued or unlisted; the verdict is still “name exists”, not “healthy package”. pub.dev may also reserve names and enforce publisher verification. Check pub.dev rules and your publisher account before claiming a name.`
	},
	{
		sourceId: `homebrew`,
		h1: `Homebrew formula name availability checker`,
		summary: `Check whether a Homebrew formula name exists in the main formulae.brew.sh API. Casks and third-party taps are separate namespaces.`,
		rules: `Homebrew formula names are lowercase tokens using letters, digits and hyphens; versioned formulae can carry an @ suffix. This row checks the main formula API, not casks, aliases or external taps.`,
		method: `Namecada requests formulae.brew.sh/api/formula/{name}.json. HTTP 404 is reported available; HTTP 200 is reported taken.`,
		caveats: `A missing formula can still conflict with a cask, an alias, a tap or an outdated name, and Homebrew policy has strict naming/audit rules. A taken formula may be an old or deprecated formula. Check Homebrew's contribution guidance before picking the name.`
	},
	{
		sourceId: `jsr`,
		h1: `JSR scope name availability checker`,
		summary: `Check whether a JSR scope is free using the jsr.io scopes API. JSR publishes packages per scope, so scope availability matters first.`,
		rules: `JSR scopes are short lowercase identifiers used in package specs; Namecada validates the label and lowercases it. This source checks scopes, while package names inside a scope are a separate step.`,
		method: `Namecada requests jsr.io/api/scopes/{name}. HTTP 200 is taken, HTTP 404 is available; HTTP 400 is also mapped as a taken/invalid response in the provider table.`,
		caveats: `JSR is evolving and can change its scope rules; a free scope does not guarantee every package under it is free. The API response should be confirmed in JSR's own UI. This is a scope check, not a legal name clearance.`
	},
	{
		sourceId: `cocoapods`,
		h1: `CocoaPods pod name availability checker`,
		summary: `Check whether a CocoaPods pod name exists on cocoapods.org. CORS blocks browser reads, so the Namecada app performs this check.`,
		rules: `CocoaPods pod names are case-insensitively resolved on the website; names are usually letters, digits, hyphens and underscores. The exact-case trunk API behaves differently, so Namecada's website route lowers the label to avoid false misses.`,
		method: `Namecada requests cocoapods.org/pods/{name}. HTTP 200 is taken; HTTP 404 is available. The site route sends no CORS headers, so it is marked app-only in the browser checker.`,
		caveats: `A pod name on the website may differ from the exact trunk record, and CocoaPods can reject names under its trunk rules. A free name is not reserved. Confirm the pod page and CocoaPods policy before creating a spec.`
	},
	{
		sourceId: `cpan`,
		h1: `CPAN module name availability checker`,
		summary: `Check a CPAN module name through the MetaCPAN API. CPAN module names are case-sensitive, so the spelling you type matters.`,
		rules: `CPAN module names are case-sensitive Perl package names; Namecada keeps your exact case for this source. Module names can contain letters, digits and the namespace separators used in Perl modules; the check targets the single label/module spelling you provide.`,
		method: `Namecada requests fastapi.metacpan.org/v1/module/{name}. HTTP 200 means a module record exists (taken); HTTP 404 means none was found (available).`,
		caveats: `CPAN has namespaces and case-sensitive collisions (for example DBI and dbi differ), and credentials/authorship are separate from the module name. A missing module can still be reserved or governed by Perl naming conventions. Check MetaCPAN and PAUSE before uploading.`
	},
	{
		sourceId: `aur`,
		h1: `AUR package name availability checker`,
		summary: `Check whether an Arch User Repository package name exists. AUR packages are community-maintained and use lowercase names.`,
		rules: `AUR package names are lowercase letters, digits, hyphens and underscores; they should not conflict with official repository package names or existing AUR entries. Namecada validates the label and checks the AUR package page.`,
		method: `Namecada requests aur.archlinux.org/packages/{name}. HTTP 200 is taken; HTTP 404 is available. The AUR does not permit CORS reads, so this source is checked by the app.`,
		caveats: `An available AUR name can still conflict with an official Arch package or violate AUR submission rules; a taken AUR entry might be orphaned or deleted. Check the AUR and Arch packaging guidelines before submitting a PKGBUILD.`
	},

	// --- Usernames / handles ---
	{
		sourceId: `github`,
		h1: `GitHub username availability checker`,
		summary: `Check whether a GitHub username or organisation name is claimable. GitHub uses one shared namespace for both.`,
		rules: `GitHub usernames are 1–39 characters of letters, digits and hyphens, cannot start or end with a hyphen, and case-insensitive names are reserved. Users and organisations share the same namespace.`,
		method: `Namecada uses GitHub's signup availability check for the username. HTTP 200 means available; HTTP 422 means not available. Reserved, suspended and recently deleted names also answer 422, so “taken” means “cannot be claimed here”.`,
		caveats: `GitHub can reserve names or block signups for policy reasons; the API is not a reservation. Check github.com/signup with your exact spelling before building a project around it. The source is marked app-only in the browser because GitHub's signup endpoint does not allow CORS.`
	},
	{
		sourceId: `gitlab`,
		h1: `GitLab username and group availability checker`,
		summary: `Check whether a GitLab username or group path is free. Namecada checks the users API first and the groups namespace as a fallback.`,
		rules: `GitLab usernames and group paths use letters, digits, underscores and hyphens, with length and reserved-word rules enforced by GitLab. Users and top-level groups share part of the URL namespace, so both are checked.`,
		method: `Namecada asks GitLab for users with that username, then checks the groups endpoint. A matching user or group is taken; both missing is available.`,
		caveats: `GitLab reserves some paths and can reject a name for policy reasons. Nested groups and project paths add more collisions, and users/groups are distinct records internally even when the URL collides. Confirm at gitlab.com before using it.`
	},
	{
		sourceId: `instagram`,
		h1: `Instagram username availability checker`,
		summary: `Check whether an Instagram username appears free. Instagram returns 200 for every name, so Namecada reads the profile shell, not just the status code.`,
		rules: `Instagram usernames use letters, digits, periods and underscores, with platform length limits. Namecada validates its handle character class and lowercases the label before checking.`,
		method: `Namecada requests instagram.com/{name}/ and looks for evidence of a real profile (the embedded username or a profile title). A generic Instagram shell is reported available. Because the page is always HTTP 200, status code alone cannot decide.`,
		caveats: `Private, empty or recently released accounts can look like the free shell, and Instagram can reserve names or block signup without a public profile. Treat “available” as a lead and confirm in Instagram's own signup. CORS blocks browser reads, so the app performs this check.`
	},
	{
		sourceId: `tiktok`,
		h1: `TikTok username availability checker`,
		summary: `Check whether a TikTok username is taken using TikTok's public oEmbed response. The profile page itself is an always-200 shell.`,
		rules: `TikTok usernames use letters, digits, periods and underscores; Namecada validates the handle characters and lowercases the input. The public profile URL cannot be used alone because it returns the same shell for every name.`,
		method: `Namecada calls TikTok's oEmbed endpoint for https://www.tiktok.com/@{name}. HTTP 200 with an author URL is taken; HTTP 400 is reported available. Other responses become unknown.`,
		caveats: `TikTok can reserve names, hide accounts or change oEmbed behaviour; a free result is not a hold. Private/suspended accounts may be missing from oEmbed. Check the signup screen before relying on the handle. CORS blocks browser reads, so the app performs this check.`
	},
	{
		sourceId: `youtube`,
		h1: `YouTube handle availability checker`,
		summary: `Check whether a YouTube @handle is available. YouTube resolves handles on a profile URL, so the HTTP status is a useful signal.`,
		rules: `YouTube handles begin with @ and use letters, digits, periods, underscores, hyphens and some scripts; Namecada validates its handle character set and checks the lowercased label. A channel name is separate from the @handle.`,
		method: `Namecada requests youtube.com/@{name}. HTTP 200 is taken; HTTP 404 is available. Redirects are followed by the app/core transport.`,
		caveats: `YouTube handles can be changed, reserved or held by channels that later become inactive, and region/consent pages can affect scraping. Confirm the handle in YouTube Studio/signup. CORS blocks browser checks, so the app performs the request.`
	},
	{
		sourceId: `x`,
		h1: `X (Twitter) username availability checker`,
		summary: `Check whether an X username is free using the public profile URL. X no longer uses the twitter.com host for canonical profiles.`,
		rules: `X usernames are up to 15 characters of letters, digits and underscores, case-insensitive, and are often claimed quickly. Namecada validates the underscore character class and lowercases the label.`,
		method: `Namecada requests x.com/{name}. HTTP 200 is taken; HTTP 404 is available. twitter.com redirects to x.com, so the canonical host is used directly.`,
		caveats: `X reserves some names, suspends accounts and changes logged-out access rules. A taken handle may be inactive but still unavailable; a 404 can be affected by regional blocking or rate limits. Check x.com/signup before committing. CORS is open for this endpoint, so the web checker can read it.`
	},
	{
		sourceId: `discord`,
		h1: `Discord username availability checker`,
		summary: `Check whether a Discord username can be claimed. Discord has no public username API, so Namecada uses the unauthenticated signup availability endpoint.`,
		rules: `Discord usernames are 2–32 characters of lowercase letters, digits, periods and underscores, with no consecutive periods. Discord can refuse spellings for reserved/system reasons; those are reported invalid, not free.`,
		method: `Namecada posts the username to Discord's username-attempt endpoint. HTTP 200 with taken:true means the name cannot be claimed; taken:false means available; an invalid shape returns 400 and is reported invalid; 429/other responses become unknown.`,
		caveats: `“Taken” includes reserved names and names that are not available for signup, not only accounts that exist. Discord's endpoint is undocumented and can change or rate-limit; treat the result as a snapshot and confirm in the Discord client. The browser cannot call it cross-origin, so the app checks it.`
	},
	{
		sourceId: `roblox`,
		h1: `Roblox username availability checker`,
		summary: `Check whether a Roblox username exists using the public usernames API. A non-empty data array means the name is taken.`,
		rules: `Roblox usernames use letters, digits and underscores with platform length limits; they are case-insensitive. Namecada validates the label before asking Roblox.`,
		method: `Namecada posts the username to users.roblox.com/v1/usernames/users with banned users included. A non-empty data array is taken; an empty array is available.`,
		caveats: `Roblox can filter/reserve names or rate-limit unauthenticated lookups. A username can exist on a banned or inactive account and still count as taken. Confirm in the Roblox signup flow; CORS blocks browser reads, so the app performs the check.`
	},
	{
		sourceId: `minecraft`,
		h1: `Minecraft (Java) username availability checker`,
		summary: `Check whether a Minecraft Java username exists through Mojang's public profile API. The current PC account system is Microsoft, not Mojang.`,
		rules: `Minecraft Java usernames are 3–16 characters of letters, digits and underscores; they are case-insensitive. A profile response means the name exists, not that the account is active.`,
		method: `Namecada requests api.mojang.com/users/profiles/minecraft/{name}. HTTP 200 is taken; HTTP 404 is available. HTTP 429 or other errors are reported unknown.`,
		caveats: `Account migration, bans and name changes can affect what answers; a missing profile does not guarantee the name is purchasable, and Mojang can restrict changes. Do not confuse Java edition names with Bedrock gamertags. Confirm in the official account flow; browser CORS is blocked so the app checks it.`
	},
	{
		sourceId: `twitch`,
		h1: `Twitch username availability checker`,
		summary: `Check whether a Twitch username exists by reading the public profile title. The page answers with the username when the channel exists.`,
		rules: `Twitch usernames use letters, digits and underscores, with platform length rules; they are case-insensitive. Namecada validates the underscore character set and lowercases the label.`,
		method: `Namecada requests twitch.tv/{name} and inspects the page title: '{name} - Twitch' is taken; plain 'Twitch' is reported available. Other responses become unknown.`,
		caveats: `Twitch can change page markup, reserve names or show consent/interstitial pages; a bot check can return unknown, not a verdict. A profile can be inactive or renamed. Confirm on Twitch and remember that CORS blocks page reads in the browser, so the app performs the check.`
	},
	{
		sourceId: `telegram`,
		h1: `Telegram username availability checker`,
		summary: `Check whether a Telegram username is taken by reading its public profile card. Telegram redirects refused spellings and does not return 404.`,
		rules: `Telegram usernames start with a letter, are 4–32 characters, use letters, digits and single interior underscores, and are case-insensitive. A refused shape redirects to telegram.org and is reported invalid; four-character names may resolve but are sold as collectibles, so they may not be claimable.`,
		method: `Namecada requests t.me/{name} without following cross-host refusals and looks for a profile card or channel preview. A card/preview is taken; a bare “Contact @” stub is available; a refusal/invalid shape is invalid.`,
		caveats: `Short usernames can be held for auction or sale on Fragment, so ordinary signup may not work, and Telegram can reserve names without a public profile. A profile card means the handle is in use; confirm in Telegram's username settings. CORS blocks browser reads, so the app checks it.`
	},
	{
		sourceId: `pinterest`,
		h1: `Pinterest username availability checker`,
		summary: `Check whether a Pinterest username exists using oEmbed, with a page fallback for names containing underscores.`,
		rules: `Pinterest usernames are 3–30 characters of letters, digits and underscores with at least one letter; hyphens, dots and all-numeric names are invalid. Namecada validates the label against the source rules before checking.`,
		method: `Namecada calls Pinterest's oEmbed endpoint (which rejects underscores) and falls back to the profile page for names with underscores. HTTP 200 with a profile is taken; HTTP 400 with “Url was not found” or a “User not found” page is available.`,
		caveats: `Pinterest can hide/deactivate accounts and rate-limit unauthenticated lookups; 401/other responses become unknown. An available result is a lead, not a reservation. Confirm in Pinterest's signup; CORS blocks browser checks, so the app performs it.`
	},
	{
		sourceId: `snapchat`,
		h1: `Snapchat username availability checker`,
		summary: `Check whether a Snapchat username exists by requesting its public profile URL. A 200 profile page is taken; 404 is free.`,
		rules: `Snapchat usernames use letters, digits, underscores and periods under platform limits, and are case-insensitive. Namecada validates its handle characters and lowercases the input.`,
		method: `Namecada requests snapchat.com/@{name}. HTTP 200 is taken; HTTP 404 is available. Other responses become unknown.`,
		caveats: `Snapchat may return a login/interstitial shell, reserve names or rate-limit requests; a shell returns unknown, not a false free. A public profile also does not prove the account is active. Confirm in Snapchat; browser CORS is blocked, so the app checks it.`
	},
	{
		sourceId: `bluesky`,
		h1: `Bluesky handle availability checker`,
		summary: `Check whether a name is available as a Bluesky .bsky.social handle using the AT Protocol availability endpoint.`,
		rules: `Bluesky handles use lowercase letters, digits and hyphens, with the default .bsky.social suffix; the handle segment has a maximum length and reserved names are hidden from resolution. Namecada checks the name plus .bsky.social.`,
		method: `Namecada asks the Bluesky handle-availability endpoint for {name}.bsky.social. 'resultAvailable' means available; 'resultUnavailable' means taken or reserved.`,
		caveats: `Bluesky can reserve/deactivate handles, and a handle can be free here while the signup UI still requires a valid account/verification. This is the default domain namespace only; custom domains are separate. Confirm in Bluesky before publishing it. The availability endpoint is readable from the browser.`
	},
	{
		sourceId: `mastodon`,
		h1: `Mastodon.social username availability checker`,
		summary: `Check whether a Mastodon.social username exists by reading its public profile URL. A 200 or 410 is taken; 404 is available.`,
		rules: `Mastodon usernames use letters, digits and underscores, case-insensitively, with instance-specific length limits. This row checks mastodon.social only, not other federated instances.`,
		method: `Namecada requests mastodon.social/@{name}. HTTP 200 or 410 (suspended) is reported taken; HTTP 404 is reported available. Redirects are followed.`,
		caveats: `A suspended or deleted account may still answer 410/404 differently, and an instance can reserve names or change federation behaviour. “Taken” here means the public profile answers or is suspended; it does not cover other Mastodon servers. Browser CORS is open for this profile endpoint.`
	},

	// --- Web3 naming systems ---
	{
		sourceId: `ens`,
		h1: `ENS (.eth) name availability checker`,
		summary: `Check whether an ENS .eth name resolves to an address. Registration is paid on Ethereum, and the resolver is a third-party API.`,
		rules: `ENS names are registered on Ethereum and can include characters beyond simple ASCII; Namecada checks the basic label you enter (letters/digits/hyphens per its label rules) as a .eth name. Registration requires an Ethereum transaction and ETH for the name/rent.`,
		method: `Namecada asks the ENS Ideas resolver at api.ensideas.com/ens/resolve/{name}.eth. A non-null address is reported taken; a null answer is reported available.`,
		caveats: `This is a resolver snapshot, not an ownership/registration guarantee: resolver outages or an unset address can make a registered name look free, and ENS supports names Namecada's input rules do not cover. Check the ENS app and Ethereum gas/rent before buying. The resolver is a third-party service.`
	},
	{
		sourceId: `sns`,
		h1: `Solana Name Service (.sol) availability checker`,
		summary: `Check whether a Solana Name Service (.sol) name resolves. Registration is paid on Solana, and the check uses a third-party SDK proxy.`,
		rules: `.sol names can contain broad Unicode characters, but Namecada checks the basic label you enter under its input rules. Registration is paid in SOL plus network fees, and pricing can vary by name length/auction.`,
		method: `Namecada queries sdk-proxy.sns.id/resolve/{name}.sol. A result with s:ok is reported taken; s:error with “Domain not found” is reported available; other responses are unknown.`,
		caveats: `The result is a snapshot from a third-party resolver and may not cover every name format. A free name is not a reservation, and registration costs are set by the Solana Name Service. Confirm on the official SNS app before committing funds.`
	},
	{
		sourceId: `hns`,
		h1: `Handshake (HNS) name availability checker`,
		summary: `Check whether a Handshake top-level name is closed or available. Handshake names are paid for through auctions, not a standard registrar.`,
		rules: `Handshake names are top-level names (not subdomains) using lowercase labels; special-use names such as example, test, invalid and localhost are reserved and cannot be claimed. Namecada lowercase the label and queries the explorer API.`,
		method: `Namecada requests hnsscan.com/api/names/{name}/details. An info.state of CLOSED is reported taken; AVAILABLE or UNKNOWN is reported free; special-use names are reported unavailable without a request. Other 502/ambiguous responses become unknown.`,
		caveats: `Handshake ownership is auction/blockchain-based and can involve renewals and wallet security; the explorer is a third-party service. A free state does not guarantee a cheap or immediate claim. Confirm with a Handshake wallet/explorer and budget for the auction.`
	},
	{
		sourceId: `namecoin`,
		h1: `Namecoin (.bit) name availability checker`,
		summary: `Check whether a Namecoin d/ name exists on the Namecoin blockchain. Registration costs NMC and the check uses a third-party explorer.`,
		rules: `Namecoin names live under the d/ namespace and are case-insensitive lowercase labels; this checker queries the name directly. Namecoin registration requires NMC and a wallet/transaction; expired names can return to the market.`,
		method: `Namecada requests explorer.namecoin.co/api/name/d%2F{name}. HTTP 404 is reported available; HTTP 200 with expired:true is available (lapsed); expired:false is taken.`,
		caveats: `A snapshot from a third-party explorer may lag behind the chain, and Namecoin merges with Bitcoin mining so confirmations matter. A taken name may be for sale, and a free/expired name still requires a wallet and fee. Verify on the Namecoin network before spending.`
	},
	{
		sourceId: `lens`,
		h1: `Lens Protocol username availability checker`,
		summary: `Check whether a Lens Protocol username exists through its public GraphQL API. Lens usernames are minted/claimed as handles.`,
		rules: `Lens usernames are handle labels with network-specific rules; Namecada checks the ASCII label you enter with its standard handle rules and lowercases it. Names are case-insensitive for lookup.`,
		method: `Namecada posts a GraphQL account query to api.lens.xyz for username.localName = {name}. A non-null account is reported taken; a null result is reported available.`,
		caveats: `Lens can change its API, network and handle rules, and a free handle may be subject to fees/minting/allowlists. The GraphQL endpoint is an undocumented keyless read route; any other shape becomes unknown. Confirm in a Lens client before planning around the name.`
	},
	{
		sourceId: `farcaster`,
		h1: `Farcaster username availability checker`,
		summary: `Check whether a Farcaster fname is free using the Farcaster names transfer endpoint. Fnames can be registered/transferred in the Farcaster ecosystem.`,
		rules: `Farcaster fnames use lowercase labels under the fname system, with registry-specific length/character rules; Namecada validates the label and lowercases it before querying.`,
		method: `Namecada requests fnames.farcaster.xyz/transfers/current?name={name}. HTTP 200 is reported taken; HTTP 404 is reported available.`,
		caveats: `Farcaster registrations can involve fees and wallet/account requirements, and names can be transferred or released; a free fname at check time is not held for you. The endpoint can change as the protocol evolves. Confirm in a Farcaster client before relying on it.`
	},
	{
		sourceId: `algorand-nfd`,
		h1: `Algorand NFD name availability checker`,
		summary: `Check whether an Algorand NFD name exists using the public NFD API. NFDs are Algorand names ending in .algo.`,
		rules: `Algorand NFD names are labels under .algo with registry-specific character/length rules; Namecada checks the label you enter under its standard rules. Names are looked up case-insensitively.`,
		method: `Namecada requests api.nf.domains/nfd/{name}.algo. HTTP 200 is taken; HTTP 404 is available.`,
		caveats: `NFD registration/minting happens on Algorand and may involve fees or auctions, and a name can be listed for resale. A 404 only means the API has no record now. Confirm in an Algorand wallet or NFD marketplace before committing funds.`
	},
	{
		sourceId: `ton-dns`,
		h1: `TON DNS name availability checker`,
		summary: `Check whether a TON DNS domain exists via the TON API. TON DNS names end in .ton and are owned on the TON blockchain.`,
		rules: `TON DNS names are labels under .ton with TON-specific normalisation; Namecada checks the basic label you enter and lowercases it. Registration is a blockchain transaction, and auction/pricing rules apply.`,
		method: `Namecada requests tonapi.io/v2/dns/{name}.ton. HTTP 200 is taken; HTTP 404 is available; other responses become unknown.`,
		caveats: `TON DNS can auction short/valuable names, and the public TON API can rate-limit or change response shapes. A free result is not a price quote or reservation. Confirm with a TON wallet/DNS marketplace before bidding or buying.`
	}
];

// Manual verification guidance for priority source pages. Keep these factual
// and aligned with docs/platforms.md; the source-page template renders them in
// a "How to verify manually" section when present.
export const MANUAL_CHECKS = {
	'domain.com': `Open a registrar’s .com search for the exact label, or query the Verisign .com RDAP endpoint; then confirm price, premium/reserved status and renewal at the registrar.`,
	'domain.io': `Query the .io RDAP endpoint or a registrar search; a missing registry record can still be premium or reserved, so confirm the price at a registrar.`,
	'domain.dev': `Query Google Registry .dev RDAP or a registrar search; confirm standard/premium pricing and plan HTTPS because the TLD is HSTS-preloaded.`,
	npm: `Query registry.npmjs.org/{name} (200 exists, 404 no record) or run npm view {name}; scoped packages (@scope/name) and npm orgs are separate namespaces.`,
	pypi: `Open pypi.org/project/{name}/ or pypi.org/pypi/{name}/json; also check punctuation and case variants because PyPI normalises project names.`,
	crates: `Open crates.io/crates/{name} or crates.io/api/v1/crates/{name}; check hyphen/underscore and case variants before claiming the name.`,
	nuget: `Open nuget.org/packages/{name} or api.nuget.org/v3-flatcontainer/{name}/index.json; IDs are case-insensitive and prefix reservation/policy still applies.`,
	github: `Open github.com/signup with the exact spelling; use github.com/{name} only as a rough taken signal; reserved, suspended and recently deleted names can 404 there while signup still refuses them.`,
	instagram: `Open instagram.com/{name}/ and compare it with a random name; every name answers 200, so judge the page body/title. Confirm the handle in Instagram’s own signup.`,
	tiktok: `Open tiktok.com/@{name} or TikTok’s oEmbed response; the profile page is an always-200 shell, so confirm the handle in the app’s signup.`,
	youtube: `Open youtube.com/@{name}; then confirm the handle in YouTube Studio/signup because reserved or held handles may still be unavailable.`,
	x: `Open x.com/{name} and then x.com/signup; a 404 profile is only a lead because reservations, suspensions and logged-out rules can differ.`,
	twitch: `Open twitch.tv/{name}; if a consent or bot page appears, treat it as unknown and check in Twitch’s settings/signup.`,
	discord: `Use Discord’s signup/registration flow or client username check; profiles are ID-addressed, so there is no public /{name} profile page. Reserved names also read as taken.`,
	gitlab: `Open gitlab.com and check both a user profile and the top-level group path; nested groups and project paths are additional namespaces.`,
	roblox: `Open roblox.com and search the username or try signup; banned or inactive accounts may still block the name.`,
	minecraft: `Check the Java profile at api.mojang.com/users/profiles/minecraft/{name} or namemc.com/profile/{name}; confirm in the official Microsoft/Minecraft account flow; Bedrock gamertags are separate.`,
	telegram: `Open t.me/{name} and confirm in Telegram’s username settings/signup. Four-character names may be Fragment collectibles rather than ordinary signup names.`,
	bluesky: `Open bsky.app or query the AT Protocol handle-availability endpoint for {name}.bsky.social; custom domains are a separate namespace.`,
	mastodon: `Open mastodon.social/@{name}; this checks mastodon.social only, not other federated servers. Confirm in the signup flow.`,
	pinterest: `Open pinterest.com/{name}/ or the Pinterest oEmbed response; confirm the handle in Pinterest’s signup.`,
	rubygems: `Open rubygems.org/gems/{name} or rubygems.org/api/v1/gems/{name}.json; check punctuation variants and inspect ownership/activity before relying on the name.`,
	hex: `Open hex.pm/packages/{name}; Hex packages and user profiles are separate namespaces; confirm in your Hex account/package settings.`,
	pub: `Open pub.dev/packages/{name}; confirm publisher verification and package policy in your pub.dev account.`,
	homebrew: `Check formulae.brew.sh/api/formula/{name}.json and formulae.brew.sh/api/cask/{name}.json; aliases and third-party taps are separate namespaces.`,
	jsr: `Open the JSR scope/package UI for {name} and query jsr.io/api/scopes/{name}; package names inside the scope are checked separately.`,
	ens: `Open app.ens.domains and search {name}.eth; registration needs an Ethereum transaction and gas/rent, and third-party resolver snapshots can lag.`,
	sns: `Open the official SNS app and search {name}.sol, or query the SNS resolver; confirm current naming-transition rules and fees before buying.`,
	farcaster: `Check fnames.farcaster.xyz/transfers/current?name={name} or a Farcaster client; confirm registration/transfer rules and fees in the app.`,
	hns: `Query hnsscan.com/api/names/{name}/details or check a Handshake explorer; registration/auctions require HNS coins and on-chain confirmation.`,
	namecoin: `Query explorer.namecoin.co/api/name/d%2F{name} or check a Namecoin wallet; .bit names live under the d/ namespace and require NMC transactions.`,
	lens: `Check a Lens client or the Lens GraphQL API for username.localName; Lens handle rules, minting and fees can change; confirm in a Lens app.`,
	'algorand-nfd': `Query api.nf.domains/nfd/{name}.algo and confirm in an Algorand wallet or NFD marketplace; registration/minting happens on Algorand and may cost fees.`,
	'ton-dns': `Check the TON DNS marketplace or tonapi.io/v2/dns/{name}.ton; short or valuable names can be auctioned and require TON transaction fees.`,
	'domain.ai': `Query the Identity Digital .ai RDAP record or a registrar search; .ai has many reserved/premium names, so confirm pricing and status at a registrar.`,
	'domain.app': `Query Google Registry .app RDAP or a registrar search; confirm price and plan HTTPS because the TLD is HSTS-preloaded.`,
	'domain.org': `Query the Public Interest Registry .org RDAP endpoint or a registrar search; confirm price, premium/reserved status and renewal at a registrar.`,
	'domain.net': `Query the Verisign .net RDAP record or a registrar search; confirm price, premium/reserved status and renewal at a registrar.`,
	'domain.xyz': `Query the CentralNic .xyz RDAP endpoint or a registrar search; check premium pricing and renewal terms before buying.`,
	cocoapods: `Open cocoapods.org/pods/{name}; CocoaPods resolves some names case-insensitively and trunk policy can reject names; confirm in the CocoaPods UI or pod trunk before creating a spec.`,
	cpan: `Query fastapi.metacpan.org/v1/module/{name} or MetaCPAN and confirm before uploading; CPAN module names are case-sensitive.`,
	aur: `Open aur.archlinux.org/packages/{name}; check official Arch repositories, AUR submission rules and naming guidelines before submitting a PKGBUILD.`,
	snapchat: `Open snapchat.com/@{name} and confirm in Snapchat’s signup; login/interstitial shells should be treated as unknown, not free.`
};
