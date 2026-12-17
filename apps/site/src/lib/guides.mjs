import { esc } from './layout.mjs';
import { UPDATED, CONTENT_UPDATED } from './constants.mjs';
import {
	organization,
	website,
	breadcrumbs,
	webPage,
	article,
	collectionPage,
	graph
} from './schema.mjs';

export const GUIDES = [
	{
		slug: 'how-to-check-domain-availability',
		title: 'How to check if a domain name is available (2026) | Namecada',
		h1: 'How to check if a domain name is available',
		description:
			'A practical 2026 guide to checking domain availability with RDAP, registrars and DNS, and why a free result is not the whole story.',
		lead: 'To check if a domain is available, query the registry for the exact TLD and confirm the result at a registrar. A registry miss usually means no record exists, but pricing, reservations and special statuses can still stop a registration.',
		body: `
		<h2>Quick answer</h2>
		<p>Start with the exact label and TLD (for example <code>acme.dev</code>, not just “acme”), query the registry through RDAP or the registrar’s search, then check the price and status at checkout. RDAP answers whether a record exists; the registrar tells you whether you can actually buy it and for how much.</p>
		<h2>Three layers to check</h2>
		<ol class="steps">
			<li><strong>Registry state (RDAP):</strong> a 200 response with a domain record means registered; 404 means no record. Namecada uses registry RDAP endpoints for its domain rows.</li>
			<li><strong>Registrar availability:</strong> the registrar adds premium/reserved status, registration price, renewal price and whether the name is in redemption or available through an aftermarket.</li>
			<li><strong>Your use of the name:</strong> trademark, company-name and brand checks are separate from domain availability. Namecada does not perform legal or trademark clearance.</li>
		</ol>
		<h2>Why a “free” result may fail at checkout</h2>
		<ul class="list">
			<li>The registry may reserve the string or price it as a premium name.</li>
			<li>The name may be in an expiry/redemption window that RDAP does not expose clearly for your purpose.</li>
			<li>The registrar may not sell that TLD or may require extra verification.</li>
		</ul>
		<h2>Check several TLDs at once</h2>
		<p>Use the <a href="/domain-name-checker">domain name availability checker</a> to query supported TLDs together, and open an individual source page such as <a href="/sources/domain-com">.com</a>, <a href="/sources/domain-io">.io</a> or <a href="/sources/domain-dev">.dev</a> to see the exact rule and caveats. For the difference between RDAP and WHOIS, read <a href="/guides/rdap-vs-whois">RDAP vs WHOIS</a>.</p>
		<h2>Naming a startup or project? Check the whole name</h2>
		<ol class="steps">
			<li><strong>Shortlist 5–10 candidate names.</strong> Check each domain on <a href="/domain-name-checker">Namecada’s domain checker</a> across the TLDs that matter.</li>
			<li><strong>Check the same names as handles, packages and Web3 names</strong> with the <a href="/username-checker">username</a>, <a href="/package-name-checker">package</a> and <a href="/web3-name-checker">Web3</a> checkers; one name across all four namespaces is stronger than a domain alone.</li>
			<li><strong>Confirm the priority handles directly</strong> in each platform’s signup and read <a href="/guides/why-a-username-looks-free-but-is-taken">why a username looks free but is taken</a>.</li>
			<li><strong>Check trademarks and company names separately</strong> (WIPO, USPTO, EUIPO or the relevant company register); Namecada does not perform legal clearance.</li>
			<li><strong>Register the domain and reserve the handles/packages promptly</strong> once confirmed; availability can change.</li>
		</ol>
		<h2>What Namecada does not tell you</h2>
		<p>Namecada reports registry state, not registrability or legal clearance. A taken name may be for sale; an available name may be premium. Confirm at a registrar and do the trademark/company checks separately before committing.</p>
		<p>For the full explanation of registry state versus price and checkout rules, read <a href="/guides/domain-availability-vs-registrability">domain availability vs registrability</a>.</p>`
	},
	{
		slug: 'how-to-check-username-availability',
		title: 'How to check username availability across platforms | Namecada',
		h1: 'How to check username availability across platforms',
		description:
			'How to check whether a username is taken across social, developer and creator platforms, why platforms disagree, and how to verify the result.',
		lead: 'To check username availability, test the exact handle on each platform that matters and confirm the ones you need inside the platform signup. A missing public profile is a useful lead, but it is not proof that the name can be registered.',
		body: `
		<h2>Quick answer</h2>
		<p>Type the exact handle once into a multi-platform checker to narrow the list, then open the signup flow for the platforms that matter. No outside tool can see reserved names, suspended accounts or private holds.</p>
		<h2>Why platforms are hard to compare</h2>
		<ul class="list">
			<li><strong>Always-200 profile pages:</strong> some sites render the same shell for every name, so the HTTP status is not a signal. Namecada reads the page body or uses an API for those sources.</li>
			<li><strong>Different namespaces:</strong> a display name is not a handle; a server instance (like Mastodon) is not the whole fediverse; a channel name is not always the @handle.</li>
			<li><strong>Reserved and hidden names:</strong> platforms can withhold names from signup without showing a profile.</li>
		</ul>
		<h2>Use the results correctly</h2>
		<table class="data-table"><thead><tr><th>Result</th><th>What to do</th></tr></thead><tbody><tr><td>Available</td><td>Strong lead. Confirm in the platform signup before announcing or printing the name.</td></tr><tr><td>Taken</td><td>Treat as unavailable; it may be inactive, but it still blocks the handle.</td></tr><tr><td>Unknown</td><td>Treat as unconfirmed, not free. Retry later or check by hand.</td></tr><tr><td>Invalid</td><td>The spelling cannot exist on that source (length/characters).</td></tr></tbody></table>
		<h2>Check a name across platforms</h2>
		<p>Use the <a href="/username-checker">username availability checker</a> to check handles across domains, packages and social sources together. Individual pages like <a href="/sources/instagram">Instagram</a>, <a href="/sources/github">GitHub</a> and <a href="/sources/discord">Discord</a> explain the exact signal and caveats.</p>
		<h2>Check the whole brand, not just the handle</h2>
		<ol class="steps">
			<li><strong>Generate 5–10 candidate names</strong> and screen each handle across the platforms you actually need with the <a href="/username-checker">username checker</a>.</li>
			<li><strong>Check the same names as domains, packages and Web3 names</strong> on the <a href="/domain-name-checker">domain</a>, <a href="/package-name-checker">package</a> and <a href="/web3-name-checker">Web3</a> hubs.</li>
			<li><strong>Confirm your top handles inside each platform’s signup</strong>; a missing public profile is not proof the name is claimable.</li>
			<li><strong>Check trademarks and company names separately</strong>; Namecada does not provide legal clearance.</li>
			<li><strong>Reserve the name on the platforms that matter</strong> once confirmed.</li>
		</ol>
		<p>If a name looks free but signup refuses it, read <a href="/guides/why-a-username-looks-free-but-is-taken">why a username looks free but is taken</a> and <a href="/guides/what-unknown-and-invalid-mean">what unknown and invalid mean</a>.</p>`
	},
	{
		slug: 'domain-availability-vs-registrability',
		title: 'Domain availability vs registrability: what “available” means',
		h1: 'Domain availability vs registrability',
		description:
			'Registry availability is not registrability. Learn why a free domain can be premium or reserved and a taken domain may be for sale.',
		lead: 'A domain is available when the registry has no record for it; it is registrable when a registrar will actually sell it to you at a stated price. Those usually agree, but premium, reserved, expired and legal issues can separate them.',
		body: `
		<h2>Quick answer</h2>
		<p>No registry record does not guarantee standard registration. Query the exact TLD in the registry (RDAP), then confirm the price, premium status and renewal at a registrar before committing. Namecada’s domain rows report registry state (available when there is no record, taken when there is one), not a shopping-cart quote or legal clearance.</p>
		<h2>Three different questions</h2>
		<table class="data-table">
			<thead><tr><th>Question</th><th>Where it is answered</th><th>What it tells you</th></tr></thead>
			<tbody>
				<tr><td><strong>Registry state</strong></td><td>The TLD registry via <a href="/guides/rdap-vs-whois">RDAP</a></td><td>Whether the registry currently has a record for the domain.</td></tr>
				<tr><td><strong>Registrability and price</strong></td><td>A registrar, using registry policy and pricing</td><td>Whether you can buy it, whether it is premium/reserved, and the renewal cost.</td></tr>
				<tr><td><strong>Legal rights</strong></td><td>Trademark/company registers and qualified advice</td><td>Whether you may use the name; Namecada does not perform this check.</td></tr>
			</tbody>
		</table>
		<h2>Why checkout can disagree with RDAP</h2>
		<table class="data-table">
			<thead><tr><th>State</th><th>What it means for registration</th></tr></thead>
			<tbody>
				<tr><td><strong>No registry record</strong></td><td>Usually available to register, but it may still be premium, reserved or restricted by registry policy.</td></tr>
				<tr><td><strong>Premium name</strong></td><td>The registry or registrar sets a higher registration or renewal price, even when no record exists yet.</td></tr>
				<tr><td><strong>Reserved name</strong></td><td>The registry withholds the string and may never sell it.</td></tr>
				<tr><td><strong>Recently expired / redemption</strong></td><td>The previous owner may still be able to recover it; it is not immediately free to register.</td></tr>
				<tr><td><strong>No nameservers</strong></td><td>A registered domain can be dormant; a DNS-only check can wrongly call it free.</td></tr>
				<tr><td><strong>Registry record exists</strong></td><td><strong>Taken</strong>: it may be active, parked, expired in redemption, or listed for sale.</td></tr>
			</tbody>
		</table>
		<h2>How to check a domain</h2>
		<ol class="steps">
			<li>Check the registry state with Namecada’s <a href="/domain-name-checker">domain checker</a> across its supported TLDs.</li>
			<li>Open the TLD’s source page (for example <a href="/sources/domain-com">.com</a> or <a href="/sources/domain-dev">.dev</a>) to see the exact RDAP endpoint and caveats.</li>
			<li>Confirm price, premium tier, renewal terms and registrar support at a registrar.</li>
			<li>Check trademarks and company names separately; domain availability is not legal clearance.</li>
			<li>If the name is taken, check whether it is actually for sale or in redemption rather than assuming it is free.</li>
		</ol>
		<h2>What Namecada does and does not do</h2>
		<p>Namecada checks its supported TLDs through registry RDAP and reports available, taken, unknown or invalid honestly. <code>unknown</code> means the registry was unreachable, rate-limited or unreadable and is never cached. Registry state is not registrar pricing, availability for sale or trademark clearance. See the <a href="/about">About page</a>, the <a href="/research/source-coverage-2026">source coverage report</a> and <a href="/guides/rdap-vs-whois">RDAP vs WHOIS</a>.</p>
		<h2>Related reading</h2>
		<ul class="link-list">
			<li><a href="/guides/rdap-vs-whois">RDAP vs WHOIS</a></li>
			<li><a href="/guides/how-to-check-domain-availability">How to check if a domain name is available</a></li>
			<li><a href="/domain-name-checker">Domain name availability checker</a></li>
		</ul>`
	},
	{
		slug: 'why-a-username-looks-free-but-is-taken',
		title: 'Is a username available if the profile returns 404? | Namecada',
		h1: 'Is a username available if the profile returns 404?',
		description:
			'No. A 404 profile page does not prove a username is free. See the causes, platform quirks and how to check availability reliably.',
		lead: 'No. A 404 only means the platform returned no page at that URL. The username could still be available, private, suspended, reserved, recently released or impossible to claim. Confirm important handles inside the platform’s own signup before committing.',
		body: `
		<h2>Quick answer</h2>
		<p><strong>No.</strong> A 404 profile page is a missing page, not proof that the username can be claimed. A platform may hide private or suspended accounts, reserve names without creating a profile, hold released names during a cooldown, or reject the name at signup. Treat a green availability result as a lead, then confirm it in the platform’s own signup or username-change screen.</p>
		<h2>What a 404 can actually mean</h2>
		<table class="data-table">
			<thead><tr><th>Possible state</th><th>Why the profile can be missing</th><th>What to do</th></tr></thead>
			<tbody>
				<tr><td><strong>Available</strong></td><td>Nobody holds the name and the platform accepts it.</td><td>Strong lead; confirm in the signup form.</td></tr>
				<tr><td><strong>Private or hidden</strong></td><td>The account exists but its profile is not publicly visible.</td><td>Check signup before assuming it is free.</td></tr>
				<tr><td><strong>Suspended or deactivated</strong></td><td>The public profile is hidden or removed while the platform still holds the name.</td><td>May stay unavailable for a cooldown period.</td></tr>
				<tr><td><strong>Reserved or blocked</strong></td><td>System words, brands, public figures or short names are withheld without a public profile.</td><td>Signup refuses it even if no profile appears.</td></tr>
				<tr><td><strong>Recently released</strong></td><td>A renamed/deleted handle is still in a cooling-off period.</td><td>Not immediately claimable; re-check later.</td></tr>
				<tr><td><strong>Invalid shape</strong></td><td>The spelling is too short, too long or uses characters the platform disallows.</td><td>Namecada reports <code>invalid</code>; choose another spelling.</td></tr>
				<tr><td><strong>Blocked or ambiguous</strong></td><td>A bot wall, rate limit or always-200 shell prevents a reliable read.</td><td>Reported as <code>unknown</code>, never as free.</td></tr>
			</tbody>
		</table>
		<h2>Platforms do not signal availability the same way</h2>
		<p>A profile URL is only one possible signal. Some platforms answer 200 for every name, some use an API, and some withhold names without any public trace. These verified examples show why a single 404 check is not enough:</p>
		<table class="data-table">
			<thead><tr><th>Platform</th><th>How its signal really behaves</th></tr></thead>
			<tbody>
				<tr><td><a href="/sources/instagram">Instagram</a></td><td>Every profile URL answers 200, so the status code alone has no signal; Namecada reads the page body/title to tell a claimed profile from a free shell.</td></tr>
				<tr><td><a href="/sources/discord">Discord</a></td><td>Profiles are ID-addressed and a made-up <code>/users/&lt;name&gt;</code> page looks like any other. Namecada uses Discord’s signup username check, which also answers taken for reserved names; 2–32 characters, <code>a-z 0-9 . _</code>, no double dots.</td></tr>
				<tr><td><a href="/sources/github">GitHub</a></td><td>Reserved, suspended and recently deleted usernames answer taken on GitHub’s signup check while the users API can answer 404. A 404 profile therefore does not mean claimable; 1–39 characters.</td></tr>
				<tr><td><a href="/sources/telegram">Telegram</a></td><td><code>t.me/{name}</code> redirects some refused handles instead of answering 404, so the redirect is part of the signal. Names start with a letter, are 4–32 characters with single interior underscores, and four-character names may be collectibles rather than claimable.</td></tr>
				<tr><td><a href="/sources/pinterest">Pinterest</a></td><td>Its oEmbed endpoint refuses underscores, so the check falls back to the profile page. Names are 3–30 letters, numbers or underscores with at least one letter; hyphens, dots and all-numeric names are invalid.</td></tr>
				<tr><td><a href="/sources/x">X</a></td><td>The profile route is a 200/404 signal, but a missing profile still does not override reservation or signup checks. Confirm the handle in signup.</td></tr>
			</tbody>
		</table>
		<h2>How Namecada reports it</h2>
		<p>Namecada keeps four verdicts separate so a blocked or ambiguous request never becomes a false green or red:</p>
		<table class="data-table">
			<thead><tr><th>Verdict</th><th>Meaning for a handle</th></tr></thead>
			<tbody>
				<tr><td><strong>Available</strong></td><td>The source’s free signal. It is a lead, not a reservation.</td></tr>
				<tr><td><strong>Taken</strong></td><td>The source says the name exists or cannot be claimed. It may be a reserved or suspended name, not necessarily an active account.</td></tr>
				<tr><td><strong>Unknown</strong></td><td>The source was blocked, rate-limited or ambiguous. It is never treated as free and never cached, so the next check retries it.</td></tr>
				<tr><td><strong>Invalid</strong></td><td>The spelling cannot exist on that source as typed. Namecada does not silently check a different spelling.</td></tr>
			</tbody>
		</table>
		<p>Read <a href="/guides/what-unknown-and-invalid-mean">what unknown and invalid mean</a> and the <a href="/about">About page</a> for source coverage and methodology.</p>
		<h2>How to check reliably</h2>
		<ol class="steps">
			<li><strong>Screen the exact handle once</strong> with the <a href="/username-checker">username availability checker</a> across the platforms that matter.</li>
			<li><strong>Read the verdict correctly:</strong> a missing profile is not proof; <code>unknown</code> is not free.</li>
			<li><strong>Confirm the handles you need</strong> in each platform’s own signup or username-change screen.</li>
			<li><strong>If a green result still fails,</strong> expect reservations, cooldown holds, short-name rules or bot checks, and test your next candidate.</li>
			<li><strong>Reserve the name promptly</strong> on the platforms you care about once confirmed.</li>
		</ol>
		<h2>Related reading</h2>
		<ul class="link-list">
			<li><a href="/username-checker">Username availability checker</a>: check one handle across supported sources.</li>
			<li><a href="/sources">Source catalogue</a>: the exact request and verdict rule for each platform.</li>
			<li><a href="/guides/how-to-check-username-availability">How to check username availability across platforms</a></li>
			<li><a href="/guides/what-unknown-and-invalid-mean">What unknown and invalid mean</a></li>
		</ul>`
	},
	{
		slug: 'package-name-availability-for-developers',
		title: 'Package name availability for developers | Namecada',
		h1: 'Package name availability for developers',
		description:
			'How to check npm, PyPI, crates.io, NuGet, RubyGems, Hex, pub.dev, JSR and Homebrew names before publishing, including endpoints and normalisation traps.',
		lead: 'To check whether a package name is available, query each registry you plan to publish to, check normalisation-equivalent spellings, and confirm in the registry’s own UI before publishing. A missing record is a lead, not a reservation.',
		body: `
		<h2>Quick answer</h2>
		<p>Look up the exact name in every registry that matters: <code>registry.npmjs.org/&lt;name&gt;</code>, <code>pypi.org/pypi/&lt;name&gt;/json</code>, <code>crates.io/api/v1/crates/&lt;name&gt;</code>, and the other endpoints below. A 404 means no record at check time; it does not reserve the name. Ownership, publish policy, reserved prefixes/scopes and registry naming rules still apply.</p>
		<p>Use the <a href="/package-name-checker">package name availability checker</a> to screen the main registries in one pass, then confirm the matches you care about in each registry’s own interface.</p>
		<h2>How each registry answers</h2>
		<table class="data-table">
			<thead><tr><th>Registry</th><th>Check endpoint</th><th>Response meaning</th><th>Watch out for</th></tr></thead>
			<tbody>
				<tr><td><a href="/sources/npm">npm</a></td><td><code>registry.npmjs.org/&lt;name&gt;</code></td><td>200 = package exists; 404 = no package record</td><td>Unscoped package names only here; <code>@scope/name</code> and npm orgs are separate/composite namespaces.</td></tr>
				<tr><td><a href="/sources/pypi">PyPI</a></td><td><code>pypi.org/pypi/&lt;name&gt;/json</code></td><td>200 = project exists; 404 = no project</td><td>Names are normalised: case and runs of hyphens, underscores and dots can collide. Check close spellings.</td></tr>
				<tr><td><a href="/sources/crates">crates.io</a></td><td><code>crates.io/api/v1/crates/&lt;name&gt;</code></td><td>200 = crate exists; 404 = no crate record</td><td>Case-insensitive; hyphen/underscore spellings are not all distinct. Check related names.</td></tr>
				<tr><td><a href="/sources/nuget">NuGet</a></td><td><code>api.nuget.org/v3-flatcontainer/&lt;name&gt;/index.json</code></td><td>200 = package index exists; 404 = no package</td><td>IDs are case-insensitive; prefix reservation and publishing policy still apply.</td></tr>
				<tr><td><a href="/sources/rubygems">RubyGems</a></td><td><code>rubygems.org/api/v1/gems/&lt;name&gt;.json</code></td><td>200 = gem exists; 404 = no gem record</td><td>Normalises some punctuation variants; no CORS, so the app checks this source instead of the browser.</td></tr>
				<tr><td><a href="/sources/hex">Hex</a></td><td><code>hex.pm/api/packages/&lt;name&gt;</code></td><td>200 = package exists; 404 = no package</td><td>Packages and Hex user profiles are separate namespaces; names use lowercase letters, digits and underscores.</td></tr>
				<tr><td><a href="/sources/pub">pub.dev</a></td><td><code>pub.dev/api/packages/&lt;name&gt;</code></td><td>200 = package exists; 404 = no package</td><td>Lowercase letters, digits and underscores; publisher verification and registry policy still apply.</td></tr>
				<tr><td><a href="/sources/jsr">JSR</a></td><td><code>jsr.io/api/scopes/&lt;name&gt;</code></td><td>200 = scope exists; 404 = no scope</td><td>This checks the scope; package names inside a scope are a separate step.</td></tr>
				<tr><td><a href="/sources/homebrew">Homebrew</a></td><td><code>formulae.brew.sh/api/formula/&lt;name&gt;.json</code></td><td>200 = formula exists; 404 = no formula</td><td>Formulae, casks, aliases and third-party taps are separate namespaces; audit naming policy applies.</td></tr>
			</tbody>
		</table>
		<h2>Availability vs claimability</h2>
		<p>A registry 404 is useful evidence that no package record exists at that moment, but it is not a reservation. Claiming the name still depends on:</p>
		<ul class="list">
			<li><strong>Ownership and access:</strong> whether you control the account, organisation, scope or publisher that can publish there.</li>
			<li><strong>Registry policy:</strong> reserved names/prefixes, squatting rules, abuse review and package-name policies.</li>
			<li><strong>Existing records:</strong> a taken package may be yanked, deprecated or inactive and still owned by someone else.</li>
			<li><strong>Normalisation:</strong> a visually different spelling may already resolve to the same name.</li>
			<li><strong>Legal rights:</strong> package-name availability is not trademark or company-name clearance.</li>
		</ul>
		<h2>Normalisation traps</h2>
		<table class="data-table">
			<thead><tr><th>Ecosystem</th><th>Watch out for</th></tr></thead>
			<tbody>
				<tr><td>npm</td><td>Scoped packages (@scope/name) and npm organisations are separate/composite namespaces; this checker targets unscoped package names.</td></tr>
				<tr><td>PyPI</td><td>Project names normalise case and runs of hyphens, underscores and dots, so visually different spellings can collide.</td></tr>
				<tr><td>crates.io</td><td>Hyphen/underscore and case variants are not all distinct; check related spellings.</td></tr>
				<tr><td>NuGet</td><td>Package IDs are case-insensitive; prefix reservation/policy still applies.</td></tr>
				<tr><td>RubyGems</td><td>Case and some punctuation variants normalise; check the gem page before publishing.</td></tr>
				<tr><td>Hex</td><td>Packages and Hex user profiles are different namespaces.</td></tr>
				<tr><td>pub.dev</td><td>Lowercase underscores only; a discontinued or unlisted package still owns its name.</td></tr>
				<tr><td>JSR</td><td>Scopes and package names are separate; this source checks scopes.</td></tr>
				<tr><td>Homebrew</td><td>Formulae, casks, aliases and third-party taps are different namespaces.</td></tr>
			</tbody>
		</table>
		<h2>Launching an open-source Rust project: check the whole name</h2>
		<p>If the project name is <code>myproject</code>, check each namespace before announcing or publishing:</p>
		<ol class="steps">
			<li><strong>crates.io:</strong> check <code>crates.io/api/v1/crates/myproject</code> and related hyphen/underscore/case variants via <a href="/sources/crates">the crates source page</a>.</li>
			<li><strong>GitHub:</strong> a user/org, a repository and packages are different namespaces. Check both <code>github.com/myproject</code> and <code>github.com/organizations/myproject</code> through <a href="/sources/github">the GitHub source page</a>.</li>
			<li><strong>npm and PyPI:</strong> check <code>registry.npmjs.org/myproject</code> and <code>pypi.org/pypi/myproject/json</code>, including normalised variants.</li>
			<li><strong>.com domain:</strong> check it with the <a href="/domain-name-checker">domain checker</a>; registry availability is not registrar price or registrability.</li>
			<li><strong>Confirm:</strong> verify the final spelling in each registry’s own UI and account settings, and check trademarks/company names separately.</li>
		</ol>
		<h2>For developers and coding agents</h2>
		<p>Check names before creating a repository or publishing a package. The <a href="/mcp">local-first Namecada MCP server</a> exposes the same Rust core to assistants and editors: use <code>list_sources</code> to see categories and limits, then <code>check_name</code> with source ids such as <code>npm</code>, <code>pypi</code>, <code>crates</code>, <code>github</code> and <code>domain.com</code>. Checks run from your machine, and <code>unknown</code> is never treated as free or cached.</p>
		<h2>Related reading</h2>
		<ul class="link-list">
			<li><a href="/package-name-checker">Package name availability checker</a>: query the supported registries in one pass.</li>
			<li><a href="/guides/what-unknown-and-invalid-mean">What unknown and invalid mean</a>: why blocked checks are not green.</li>
			<li><a href="/mcp">Namecada MCP server</a>: local checks for coding agents.</li>
			<li><a href="/guides/domain-availability-vs-registrability">Domain availability vs registrability</a>: the same caveat for domains.</li>
		</ul>`
	},
	{
		slug: 'what-unknown-and-invalid-mean',
		title: 'What unknown and invalid mean in Namecada',
		h1: 'What unknown and invalid mean',
		description:
			'Namecada reports four verdicts. Learn why unknown is never cached, why invalid is not the same as taken, and how to read the report.',
		lead: 'Namecada uses four verdicts so the report never pretends to know more than the source answered: available, taken, unknown and invalid. Unknown is never cached; invalid means the name cannot exist on that source as typed.',
		body: `
		<h2>Quick answer</h2>
		<p><strong>Unknown</strong> means the source could not be read reliably (it was unreachable, rate-limited, blocked or ambiguous), so the name is unconfirmed, never free. It is never cached, so a later check retries it. <strong>Invalid</strong> means the spelling cannot exist on that source at all (too short, too long or wrong characters); Namecada does not silently check a different spelling.</p>
		<h2>The four verdicts</h2>
		<table class="data-table">
			<thead><tr><th>Verdict</th><th>What the source said</th><th>How to treat it</th></tr></thead>
			<tbody>
				<tr><td><strong>Available</strong></td><td>The source’s free/no-record signal.</td><td>A lead, not a reservation; confirm at the platform, registry or registrar.</td></tr>
				<tr><td><strong>Taken</strong></td><td>The name exists or cannot be claimed; for domains, the registry has a record.</td><td>Unavailable as printed; it may be a reserved name, not an active account.</td></tr>
				<tr><td><strong>Unknown</strong></td><td>Timeout, block, rate limit, unreadable/ambiguous body or unexpected status.</td><td>Unconfirmed and <strong>not free</strong>; never cached, so retry later or check manually.</td></tr>
				<tr><td><strong>Invalid</strong></td><td>The label breaks that source’s length or character rules.</td><td>It cannot exist there as typed; no alternate spelling is checked.</td></tr>
			</tbody>
		</table>
		<h2>Examples</h2>
		<table class="data-table">
			<thead><tr><th>Situation</th><th>Verdict</th></tr></thead>
			<tbody>
				<tr><td>A TLD registry answers HTTP 404 with no record for the domain.</td><td><code>available</code></td></tr>
				<tr><td>The registry returns a domain record, or a platform’s signup endpoint refuses the handle.</td><td><code>taken</code></td></tr>
				<tr><td>A profile URL answers 200 for every name, or a source returns 429/403/bot-wall HTML.</td><td><code>unknown</code> until the source’s real signal is readable</td></tr>
				<tr><td>A label is shorter than the platform minimum or contains disallowed characters.</td><td><code>invalid</code></td></tr>
			</tbody>
		</table>
		<h2>Why unknown is never cached</h2>
		<p>Many checkers collapse blocked or ambiguous answers into “available” or “taken”. That produces false greens and false reds. Keeping <code>unknown</code> separate means a transient failure is not shown as a free name and heals on the next check instead of being stored as a wrong answer. A fourth verdict for “cannot exist here” also prevents discarded characters or truncation from looking like a real check.</p>
		<h2>Two machines can disagree</h2>
		<p>A verdict depends on the network the request came from: a different IP, user agent, region or TLS fingerprint can pass or fail a bot wall differently. The app records the moment and never presents a cached verdict as a promise.</p>
		<p>See the <a href="/about">About page</a> for source coverage, the <a href="/sources">source catalogue</a> for per-source rules, and <a href="/guides/why-a-username-looks-free-but-is-taken">why a username looks free but is taken</a> for the 404 case.</p>`
	},
	{
		slug: 'rdap-vs-whois',
		title: 'RDAP vs WHOIS: how registry lookups work | Namecada',
		h1: 'RDAP vs WHOIS',
		description:
			'RDAP is structured JSON over HTTPS; WHOIS is port-43 text. See how registry RDAP responses map to domain availability and why Namecada uses RDAP.',
		lead: 'RDAP (Registration Data Access Protocol) returns structured JSON registry data over HTTPS. It is replacing port-43 WHOIS for many TLDs and gives Namecada a clearer availability signal: a record exists (taken) or it does not (an available lead); ambiguous responses are unknown.',
		body: `
		<h2>Quick answer</h2>
		<p>RDAP and WHOIS both query registry data, but RDAP returns structured JSON over HTTPS with HTTP status codes. Namecada uses RDAP for its 21 supported TLDs. An HTTP 404 means the registry has no record at check time: a registration lead, not a guarantee that you can buy the name at a standard price.</p>
		<h2>RDAP vs WHOIS at a glance</h2>
		<table class="data-table">
			<thead><tr><th>Property</th><th>RDAP</th><th>WHOIS</th></tr></thead>
			<tbody>
				<tr><td><strong>Transport</strong></td><td>HTTPS</td><td>Port 43, plain text</td></tr>
				<tr><td><strong>Format</strong></td><td>Structured JSON</td><td>Free-form text</td></tr>
				<tr><td><strong>Result signal</strong></td><td>HTTP status plus JSON fields</td><td>Server text conventions</td></tr>
				<tr><td><strong>Namecada use</strong></td><td>Registry availability checks across supported TLDs</td><td>Not used for availability checks</td></tr>
			</tbody>
		</table>
		<h2>How Namecada maps RDAP responses</h2>
		<table class="data-table">
			<thead><tr><th>Registry response</th><th>Namecada verdict</th></tr></thead>
			<tbody>
				<tr><td>HTTP 200 with a domain record</td><td><strong>Taken</strong>: the registry has a record; it may be active, parked, expired in redemption or for sale.</td></tr>
				<tr><td>HTTP 404 / no record</td><td><strong>Available</strong>: no registry record; premium pricing, reservations and registrar rules still apply.</td></tr>
				<tr><td>Other response, timeout or unreadable body</td><td><strong>Unknown</strong>: never cached and never treated as free.</td></tr>
				<tr><td>Label breaks the source’s length/character rules</td><td><strong>Invalid</strong>: cannot exist there as typed.</td></tr>
			</tbody>
		</table>
		<h2>What RDAP does not tell you</h2>
		<p>RDAP is registry state, not a registrar checkout. Premium pricing, reservations, redemption periods, registrar support, aftermarket availability and trademark/company rights are separate checks. RDAP can also omit some registrant details for privacy; do not expect full contact data. Read <a href="/guides/domain-availability-vs-registrability">domain availability vs registrability</a> for the full distinction.</p>
		<h2>Official references</h2>
		<ul class="list">
			<li><a href="https://www.rfc-editor.org/rfc/rfc9082">RFC 9082: RDAP Query Format</a></li>
			<li><a href="https://www.rfc-editor.org/rfc/rfc9083">RFC 9083: RDAP JSON Responses</a></li>
			<li><a href="https://www.icann.org/en/contracted-parties/registry-operators/registration-data-access-protocol/rdap-faqs-31-08-2018-en">ICANN: RDAP FAQs</a></li>
			<li><a href="https://www.vip.icann.org/en/contracted-parties/registry-operators/registration-data-access-protocol/information-for-rdap-users-31-08-2018-en">ICANN: Information for RDAP users</a></li>
		</ul>
		<h2>Try it</h2>
		<p>Use the <a href="/domain-name-checker">domain name checker</a> across supported TLDs. Open a source page such as <a href="/sources/domain-com">.com</a>, <a href="/sources/domain-dev">.dev</a> or <a href="/sources/domain-io">.io</a> to see the exact registry endpoint and caveats.</p>
		<h2>Related reading</h2>
		<ul class="link-list">
			<li><a href="/guides/how-to-check-domain-availability">How to check if a domain name is available</a></li>
			<li><a href="/guides/domain-availability-vs-registrability">Domain availability vs registrability</a></li>
			<li><a href="/sources">Source catalogue</a></li>
		</ul>`
	},
	{
		slug: 'privacy-on-device-name-checking',
		title: 'Private name checker: no account, local-first | Namecada',
		h1: 'Private name availability checker: what stays on your device',
		description:
			'No account and no uploaded name list. See what stays on your device, what each check sends to a source, and how the browser, app and MCP checks differ.',
		lead: 'Yes. Namecada checks names without an account and without uploading your list to a Namecada server. The app, CLI and local-first MCP server run the Rust core on your device; each live check then asks the relevant registry or platform directly. The individual name leaves your device for that source, but your wider list and history stay local.',
		body: `
		<h2>Quick answer</h2>
		<p>Namecada runs checks on your device with no account and no Namecada server between you and the source. It does not upload your list of name ideas; each live check queries the registry or platform directly, so the source sees the individual name being checked. Namecada does not centrally store or track the names you check.</p>
		<h2>What stays local vs what leaves</h2>
		<table class="data-table">
			<thead><tr><th>Data</th><th>What happens</th><th>Where it goes</th></tr></thead>
			<tbody>
				<tr><td><strong>Your list of ideas</strong></td><td>Stays local; only the name you submit for a check is queried.</td><td>Never sent to Namecada.</td></tr>
				<tr><td><strong>Checked names and verdicts</strong></td><td>Live requests go directly from your device to each source; recent history is stored locally in the app.</td><td>The individual name goes to that source; no Namecada server in between.</td></tr>
				<tr><td><strong>Account / identity</strong></td><td>No account, login or Namecada user identifier.</td><td>Nothing sent to Namecada.</td></tr>
				<tr><td><strong>Site analytics</strong></td><td>Self-hosted, cookieless aggregate pageviews/actions; query strings and checked names excluded.</td><td>Our analytics host, without cookies or persistent visitor IDs.</td></tr>
			</tbody>
		</table>
		<h2>How the surfaces differ</h2>
		<ul class="list">
			<li><strong>Browser checker:</strong> runs in your browser and can only read sources that send CORS headers. In the 15 Dec 2026 audit, 99 sources are checkable in the web checker (111 browser-readable providers); the app covers all 520. Checks go from your browser directly to each source.</li>
			<li><strong>App (Android/desktop):</strong> runs the same Rust core on your device with no CORS limit and reaches all 520 checked providers. Recent names and verdicts stay in local storage; deleting the app removes them. The desktop app’s GitHub update check carries no name or history.</li>
			<li><strong>Local-first MCP server:</strong> speaks MCP over stdio on your machine for assistants and coding agents, with no Namecada backend. See <a href="/mcp">MCP server docs</a>.</li>
		</ul>
		<h2>Why it is not “fully offline”</h2>
		<p>A live availability check has to ask a remote registry or platform whether the name exists. That means checking a name requires network access, and the source you query can see the request (including your IP address, as with any direct web request). What Namecada avoids is sending your whole list, account identity or check history to a central Namecada server. If a source cannot be reached or is ambiguous, Namecada reports <code>unknown</code> rather than guessing; <code>unknown</code> is never cached.</p>
		<h2>Cookieless analytics and host logs</h2>
		<p>The website uses self-hosted Umami analytics to count pageviews and aggregate actions without cookies, persistent identifiers or checked names. Query strings are excluded, and the host’s Caddy access logs strip query strings. You do not need a consent banner for this setup. Read the full <a href="/privacy">privacy notice</a> for controllers, logs, retention and your rights.</p>
		<h2>Try it</h2>
		<ul class="link-list">
			<li><a href="/">Check a name in the browser</a></li>
			<li><a href="/download">Download the app for Android, Linux, macOS or Windows</a></li>
			<li><a href="/mcp">Run the local-first MCP server for coding agents</a></li>
			<li><a href="/research/source-coverage-2026">Source coverage report</a>: browser reachability and audit methodology</li>
			<li><a href="/about">About Namecada</a>: verdicts, coverage and limits</li>
		</ul>
		<h2>Related reading</h2>
		<ul class="link-list">
			<li><a href="/guides/what-unknown-and-invalid-mean">What unknown and invalid mean</a></li>
			<li><a href="/guides/why-a-username-looks-free-but-is-taken">Is a username available if the profile returns 404?</a></li>
			<li><a href="/privacy">Privacy notice</a></li>
		</ul>`
	},
	{
		slug: 'ai-agent-name-availability-check',
		title: 'AI agent name availability checks with MCP | Namecada',
		h1: 'How AI coding agents check name availability',
		description:
			'Use a deterministic tool instead of guessing from 404s. See how AI coding agents check domains, packages, handles and Web3 names with Namecada MCP.',
		lead: 'An AI coding agent should call a deterministic availability tool rather than infer availability from a page load. Namecada ships a local-first MCP server (stdio JSON-RPC) exposing check_name, list_sources and get_source, so an agent can check domains, handles, packages and Web3 names from the user’s machine with no Namecada account.',
		body: `
		<h2>Quick answer</h2>
		<p>Give the agent a structured tool that returns separate verdicts (<code>available</code>, <code>taken</code>, <code>unknown</code> and <code>invalid</code>) and make it distinguish availability from claimability. Namecada’s <a href="/mcp">MCP server</a> exposes <code>check_name</code>, <code>list_sources</code> and <code>get_source</code> over stdio, runs the Rust core locally and has no Namecada backend.</p>
		<h2>Why a plain URL fetch is not enough</h2>
		<ul class="list">
			<li><strong>404s are ambiguous:</strong> a missing profile can be private, suspended, reserved or in a cooldown period; some sites answer 200 for every name. See <a href="/guides/why-a-username-looks-free-but-is-taken">why a username looks free but is taken</a>.</li>
			<li><strong>CORS and bot walls:</strong> browser fetches cannot read many sources, and rate-limited/unreadable responses must be <code>unknown</code>, never guessed as free.</li>
			<li><strong>Namespaces and normalisation:</strong> PyPI normalises punctuation, crates.io hyphen/underscore/case variants collide, npm scopes are separate and GitHub org/user/repo namespaces differ. See <a href="/guides/package-name-availability-for-developers">package-name availability for developers</a>.</li>
			<li><strong>Claimability:</strong> registry availability is not a reservation, registrar price or legal clearance.</li>
		</ul>
		<h2>Agent workflow</h2>
		<ol class="steps">
			<li><strong>Generate a shortlist</strong> of candidate names for the project, package, brand or handle.</li>
			<li><strong>Call <code>list_sources</code></strong> (or use known source ids) to see what Namecada checks and each source’s limits.</li>
			<li><strong>Call <code>check_name</code></strong> for the exact name across domains, package registries, handles and Web3 systems.</li>
			<li><strong>Read the verdicts carefully:</strong> treat <code>unknown</code> as unconfirmed and retry/check manually; never announce an available name as reserved.</li>
			<li><strong>Confirm the final candidate</strong> at the registry/registrar and in each platform’s signup before creating the repo or publishing the package.</li>
		</ol>
		<h2>Use Namecada MCP</h2>
		<p>Build and run the server from the repository:</p>
		<pre><code>cargo build --release -p namecada --bin namecada-mcp
./target/release/namecada-mcp</code></pre>
		<p>It reads one JSON-RPC message per line on stdin and writes responses on stdout. Example tool call:</p>
		<pre><code>{"name":"check_name","arguments":{"name":"acme","sources":["domain.com","npm","github"]}}</code></pre>
		<p><code>check_name</code> returns verdicts with the source, URL, paid flag and detail; <code>list_sources</code> lists the catalogue and limits; <code>get_source</code> returns one source’s metadata and rule summary. Checks go directly from your machine to each source; there is no Namecada account or backend. See the <a href="/mcp">MCP docs</a> for client configuration and examples.</p>
		<h2>Agent prompt example</h2>
		<p>“Before creating this Rust crate and repository, check the name <code>myproject</code> on crates.io, GitHub, npm, PyPI and the .com domain. Report any taken or unknown results; do not announce the name until it is confirmed.”</p>
		<h2>Limits</h2>
		<p>The MCP server reports availability signals, not reservations or legal clearance. Source availability, rate limits and terms still apply; a blocked/unreadable check is <code>unknown</code> and never cached. Trademark, company-name and legal checks remain separate.</p>
		<h2>Related reading</h2>
		<ul class="link-list">
			<li><a href="/mcp">Namecada MCP server docs</a></li>
			<li><a href="/guides/package-name-availability-for-developers">Package name availability for developers</a></li>
			<li><a href="/guides/what-unknown-and-invalid-mean">What unknown and invalid mean</a></li>
			<li><a href="/guides/why-a-username-looks-free-but-is-taken">Is a username available if the profile returns 404?</a></li>
		</ul>`
	},
	{
		slug: 'open-source-username-checkers',
		title: 'Open-source username checkers: discovery vs availability | Namecada',
		h1: 'Open-source username checkers: discovery vs availability',
		description:
			'Open-source username tools do different jobs: account discovery (Sherlock, Maigret, WhatsMyName) vs availability checking across domains, handles, packages and Web3.',
		lead: 'Open-source username tools answer two different questions. Discovery tools find where a username already exists; availability checkers help decide whether a name can be claimed across domains, handles, package registries and Web3. Choose the job first.',
		body: `
		<h2>Quick answer</h2>
		<p>Use discovery tools such as <strong>Sherlock</strong>, <strong>Maigret</strong>, <strong>WhatsMyName</strong> and <strong>Blackbird</strong> to find existing accounts. Use availability tools such as <strong>Namecada</strong> or <strong>Socialscan</strong> to check whether a name can be claimed. Namecada is open source and combines domains, usernames, package registries and Web3 in one pass; it does not claim OSINT account-discovery parity.</p>
		<h2>Open-source tools compared</h2>
		<table class="data-table">
			<thead><tr><th>Tool</th><th>Primary job</th><th>Scope and output</th></tr></thead>
			<tbody>
				<tr><td><a href="https://github.com/pxmr/namecada">Namecada</a></td><td>Name availability across namespaces</td><td>520 checked providers across 580 listed namespaces: 21 RDAP TLDs, usernames/handles, package registries and Web3. Verdicts: available/taken/unknown/invalid. Rust core; browser checker, Android/desktop app and local-first MCP server.</td></tr>
				<tr><td><a href="https://github.com/sherlock-project/sherlock">Sherlock</a></td><td>Account discovery</td><td>Searches hundreds of sites for existing profiles; supports multiple usernames; TXT, CSV and XLSX output; command-line.</td></tr>
				<tr><td><a href="https://github.com/soxoj/maigret">Maigret</a></td><td>Account discovery</td><td>Searches thousands of sites, extracts profile information/linked accounts; HTML, PDF and JSON reports; Python CLI and web interface.</td></tr>
				<tr><td><a href="https://github.com/iojw/socialscan">Socialscan</a></td><td>Availability check</td><td>Checks registration availability across a smaller platform set; available/taken/invalid; Python CLI and library.</td></tr>
				<tr><td><a href="https://github.com/WebBreacher/WhatsMyName">WhatsMyName</a></td><td>Detection dataset</td><td>Community-maintained username detection rules covering hundreds of sites; used by other tools for custom integrations.</td></tr>
				<tr><td><a href="https://github.com/p1ngul1n0/blackbird">Blackbird</a></td><td>Discovery and reporting</td><td>Searches usernames and email addresses using WhatsMyName-style detection data; PDF and CSV reporting.</td></tr>
				<tr><td><a href="https://github.com/amirhosse1n/namescope">NameScope</a></td><td>Candidate availability</td><td>Checks GitHub, Instagram and Telegram; generates username variations; keeps local scan history.</td></tr>
				<tr><td><a href="https://github.com/mastermunj/username-checker">Username Checker</a></td><td>Batch checking</td><td>Checks roughly 478 websites from TypeScript/Node; batch username checking; JSON, CSV and text output.</td></tr>
			</tbody>
		</table>
		<h2>Why discovery is not availability</h2>
		<p>Finding no profile on a website is not proof a username can be claimed. The account may be private, suspended or reserved, or the name may be in a release cooldown; platforms can also block automated checks. A missing profile can therefore look the same as an available name. Read <a href="/guides/why-a-username-looks-free-but-is-taken">is a username available if the profile returns 404?</a> and <a href="/guides/what-unknown-and-invalid-mean">what unknown and invalid mean</a>.</p>
		<h2>Namecada’s open-source facts</h2>
		<ul class="list">
			<li><strong>Coverage:</strong> 580 listed namespaces and 520 checked providers at the 15 Dec 2026 baseline, including 21 RDAP TLDs, 24 package sources, 467 username/handle sources and 8 Web3 sources; 99 sources checkable in the browser and 111 browser-readable providers in the CORS audit. See the <a href="/research/source-coverage-2026">source coverage report</a> and <a href="/sources">source catalogue</a>.</li>
			<li><strong>Local-first and open source:</strong> MIT OR Apache-2.0, Rust core, no account and no Namecada server in between. Checks leave the device directly for each source; <code>unknown</code> is never cached.</li>
			<li><strong>Surfaces:</strong> browser checker (CORS-readable subset), Android/desktop app (all 520 checked providers), Chrome extension prototype and local-first <a href="/mcp">MCP server</a>.</li>
			<li><strong>Limits:</strong> Namecada is an availability checker, not an OSINT account-finder or a trademark/company-registry service. It does not guarantee registration or claimability.</li>
		</ul>
		<h2>Choose by goal</h2>
		<table class="data-table">
			<thead><tr><th>Your goal</th><th>Start with</th></tr></thead>
			<tbody>
				<tr><td>Check one brand/project name across domains, handles, packages and Web3</td><td><a href="/">Namecada</a></td></tr>
				<tr><td>Find where an existing username has accounts</td><td>Sherlock, Maigret, Blackbird, WhatsMyName rules</td></tr>
				<tr><td>Check claimability on a smaller set of platforms in code</td><td>Socialscan or <a href="/mcp">Namecada MCP</a></td></tr>
				<tr><td>Find available usernames on GitHub, Instagram or Telegram</td><td>NameScope or <a href="/username-checker">Namecada</a></td></tr>
			</tbody>
		</table>
		<h2>Related reading</h2>
		<ul class="link-list">
			<li><a href="/username-checker">Username availability checker</a></li>
			<li><a href="/package-name-checker">Package name checker</a> and <a href="/domain-name-checker">domain checker</a></li>
			<li><a href="/mcp">Local-first MCP server for coding agents</a></li>
			<li><a href="/sources">Source catalogue</a> and <a href="/research/source-coverage-2026">source coverage report</a></li>
			<li><a href="/guides/why-a-username-looks-free-but-is-taken">Is a username available if the profile returns 404?</a></li>
		</ul>`
	}
];

export function guidePage(slug) {
	const guide = GUIDES.find((item) => item.slug === slug);
	if (!guide) return null;
	const path = `/guides/${guide.slug}`;
	const crumbs = [
		{ name: 'Home', path: '/' },
		{ name: 'Guides', path: '/guides' },
		{ name: guide.h1, path }
	];
	return {
		path,
		title: guide.title,
		description: guide.description,
		h1: esc(guide.h1),
		intro: `<p class="lead">${esc(guide.lead)}</p>`,
		breadcrumbs: crumbs,
		body: guide.body,
		ogType: 'article',
		schema: graph(
			organization(),
			website(),
			breadcrumbs(crumbs, path),
			webPage({
				path,
				title: guide.title,
				description: guide.description,
				type: 'WebPage',
				updated: CONTENT_UPDATED,
				breadcrumb: true
			}),
			article({
				path,
				headline: guide.h1,
				description: guide.description,
				datePublished: CONTENT_UPDATED,
				dateModified: CONTENT_UPDATED
			})
		),
		updated: CONTENT_UPDATED
	};
}

export const GUIDE_SLUGS = GUIDES.map((guide) => guide.slug);

export function guidesHub() {
	const path = '/guides';
	const title = 'Guides to checking name availability | Namecada';
	const description =
		'Practical guides on domain, username and package-name availability, verdicts, privacy and AI-agent checks before you commit.';
	const crumbs = [
		{ name: 'Home', path: '/' },
		{ name: 'Guides', path }
	];
	const items = GUIDES.map((guide) => ({
		path: `/guides/${guide.slug}`,
		name: guide.h1
	}));
	return {
		path,
		title,
		description,
		h1: 'Name availability guides',
		intro:
			'<p class="lead">Practical answers to the questions that come up before you claim a name: how checks work, why results differ and what to verify yourself.</p>',
		breadcrumbs: crumbs,
		body: `<section class="content-section"><ul class="card-grid">${GUIDES.map(
			(guide) =>
				`<li class="card"><a href="/guides/${guide.slug}"><strong>${esc(guide.h1)}</strong><span>${esc(guide.description)}</span></a></li>`
		).join('')}</ul></section>`,
		schema: graph(
			organization(),
			website(),
			breadcrumbs(crumbs, path),
			collectionPage({
				path,
				title,
				description,
				items,
				updated: CONTENT_UPDATED,
				breadcrumb: true
			})
		),
		updated: CONTENT_UPDATED
	};
}
