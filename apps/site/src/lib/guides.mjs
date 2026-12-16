import { esc } from './layout.mjs';
import { UPDATED } from './constants.mjs';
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
		<h2>What Namecada does not tell you</h2>
		<p>Namecada reports registry state, not registrability or legal clearance. A taken name may be for sale; an available name may be premium. Confirm at a registrar and do the trademark/company checks separately before committing.</p>`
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
		<p>If a name looks free but signup refuses it, read <a href="/guides/why-a-username-looks-free-but-is-taken">why a username looks free but is taken</a>.</p>`
	},
	{
		slug: 'domain-availability-vs-registrability',
		title: 'Domain availability vs registrability: what “available” means',
		h1: 'Domain availability vs registrability',
		description:
			'An available domain is not always a standard-price purchase. Learn about registry state, premium names, reservations and expired domains.',
		lead: '“Available” usually means the registry has no record for a domain. “Registrable” means a registrar will sell it to you at a stated price under its rules. The two often agree, but premium, reserved and expired names can separate them.',
		body: `
		<h2>The registry sends the first answer</h2>
		<p>Registries publish RDAP endpoints per TLD. Namecada queries the registry and reports available when there is no record, taken when there is one. That is a factual snapshot of the registry record, not a shopping cart promise.</p>
		<h2>Why checkout can disagree</h2>
		<ul class="list">
			<li><strong>Premium names:</strong> registries price some high-demand strings above the standard rate; the registry still has no record for a free premium name.</li>
			<li><strong>Reserved names:</strong> registries and registrars hold some strings and may not sell them at all.</li>
			<li><strong>Redemption/expiry:</strong> a recently expired name may remain recoverable for the previous owner and not immediately registrable.</li>
			<li><strong>No nameservers:</strong> a registered name can be absent from DNS; a DNS-only check can wrongly call it free.</li>
		</ul>
		<h2>What to do</h2>
		<ol class="steps">
			<li>Check the registry state with Namecada’s <a href="/domain-name-checker">domain checker</a>.</li>
			<li>Open the TLD’s source page (for example <a href="/sources/domain-com">.com</a>) to see the method and caveats.</li>
			<li>Confirm price, premium tier and renewal at a registrar.</li>
			<li>Do your trademark/company checks separately; availability is not legal clearance.</li>
		</ol>
		<p>If you want to know how the registry records work, see <a href="/guides/rdap-vs-whois">RDAP vs WHOIS</a>.</p>`
	},
	{
		slug: 'why-a-username-looks-free-but-is-taken',
		title: 'Why a username looks free but signup refuses it | Namecada',
		h1: 'Why a username looks free but is taken',
		description:
			'Missing profiles are not proof a handle is free. Reserved names, hidden accounts, short-name rules and platform checks explain false greens.',
		lead: 'A username checker can see only public signals. Platforms also reserve strings, hide or suspend accounts, apply short-name rules and change their signup checks. That gap is why a green result is a lead, not a reservation.',
		body: `
		<h2>Common reasons a “free” name fails</h2>
		<ul class="list">
			<li><strong>Reserved names:</strong> a platform withholds system words, brand names, public figures or short names without creating a public profile.</li>
			<li><strong>Hidden or suspended accounts:</strong> private/deactivated accounts may not answer a public profile URL, yet the name is still held.</li>
			<li><strong>Short names and collectibles:</strong> short handles may resolve but be withheld from signup or sold/auctioned separately (Telegram Fragment is one example).</li>
			<li><strong>Recent release holds:</strong> platforms keep a recently released handle unavailable for a cooling-off period.</li>
			<li><strong>Platform-specific rules:</strong> minimum lengths, maximum lengths and character restrictions can make a spelling impossible even if a profile-looking URL loads.</li>
		</ul>
		<h2>How Namecada stays honest</h2>
		<p>Namecada reports <code>unknown</code> when a source is blocked, rate-limited or ambiguous, and never caches unknown. It reports <code>invalid</code> when the source cannot hold the spelling as typed. Its source pages explain each platform’s signal and do not present every green row as a guarantee.</p>
		<h2>What to do with a result</h2>
		<p>Confirm your top one or two handles directly in the platform’s signup form. If a name looks free but fails, try a close alternative and check it with the <a href="/username-checker">username checker</a>. For platforms that hide names, the signup form is the final source of truth.</p>`
	},
	{
		slug: 'package-name-availability-for-developers',
		title: 'Package name availability for developers | Namecada',
		h1: 'Package name availability for developers',
		description:
			'How to check npm, PyPI, crates.io, NuGet, RubyGems, Hex, pub.dev, JSR and Homebrew names before publishing, including normalisation traps.',
		lead: 'Before publishing a library, check the exact package name on every registry you plan to use. Each ecosystem has its own character rules, normalisation and ownership model, and some names are reserved or blocked even when no package page appears.',
		body: `
		<h2>Check the registries you will publish to</h2>
		<p>Use the <a href="/package-name-checker">package name availability checker</a> to check the main registries in one pass. Individual pages explain the quirks: <a href="/sources/npm">npm</a>, <a href="/sources/pypi">PyPI</a>, <a href="/sources/crates">crates.io</a>, <a href="/sources/nuget">NuGet</a>, <a href="/sources/rubygems">RubyGems</a>, <a href="/sources/hex">Hex</a>, <a href="/sources/pub">pub.dev</a>, <a href="/sources/jsr">JSR</a> and <a href="/sources/homebrew">Homebrew</a>.</p>
		<h2>Normalisation traps</h2>
		<table class="data-table">
			<thead><tr><th>Ecosystem</th><th>Watch out for</th></tr></thead>
			<tbody>
				<tr><td>npm</td><td>Scoped packages (@scope/name) and npm organisations are separate/composite namespaces; this checker targets unscoped package names.</td></tr>
				<tr><td>PyPI</td><td>Project names normalise runs of hyphens, underscores and dots, so visually different spellings can collide.</td></tr>
				<tr><td>crates.io</td><td>Hyphen/underscore and case variants are not all distinct; check related spellings.</td></tr>
				<tr><td>NuGet</td><td>Package IDs are case-insensitive; prefix reservation/policy still applies.</td></tr>
				<tr><td>Hex</td><td>Packages and Hex user profiles are different namespaces.</td></tr>
				<tr><td>JSR</td><td>Scopes and package names are separate; this source checks scopes.</td></tr>
				<tr><td>Homebrew</td><td>Formulae, casks, aliases and third-party taps are different namespaces.</td></tr>
			</tbody>
		</table>
		<h2>Before you publish</h2>
		<ul class="list">
			<li>Check the name in the registry’s own UI/signup, because API availability is a snapshot.</li>
			<li>Check your account/scope/org permissions and any reserved-prefix rules.</li>
			<li>Check GitHub/org handles and a matching domain if the project will have a public home.</li>
			<li>Do not assume package-name availability gives trademark rights.</li>
		</ul>
		<h2>For coding agents</h2>
		<p>The <a href="/mcp">local-first MCP server</a> exposes the same Rust core to assistants/editors so they can check a name from your machine without sending it to Namecada. Use <code>list_sources</code> to see categories and limits before calling <code>check_name</code>.</p>`
	},
	{
		slug: 'what-unknown-and-invalid-mean',
		title: 'What unknown and invalid mean in Namecada',
		h1: 'What unknown and invalid mean',
		description:
			'Namecada reports four verdicts. Learn why unknown is never cached, why invalid is not the same as taken, and how to read the report.',
		lead: 'Namecada uses four verdicts so the report never pretends to know more than the source answered: available, taken, unknown and invalid. Unknown is never cached; invalid means the name cannot exist on that source as typed.',
		body: `
		<h2>The four verdicts</h2>
		<ul class="points">
			<li><strong>Available.</strong> The source gave its free/no-record answer. Treat it as a lead and confirm at the registrar/platform for the important ones.</li>
			<li><strong>Taken.</strong> The source answered that the name exists or cannot be claimed. For domains it is registry state; for handles it may include reserved names.</li>
			<li><strong>Unknown.</strong> The source was unreachable, rate-limited, blocked, or returned a body that could not be read. It is never cached, so the next check retries it.</li>
			<li><strong>Invalid.</strong> The label cannot exist on that source (too short, too long, wrong characters). Input is taken as-is: Namecada does not silently check another spelling.</li>
		</ul>
		<h2>Why this matters</h2>
		<p>Many checkers collapse blocked or ambiguous answers into “available” or “taken”. That produces false greens and false reds. A fourth verdict for “cannot exist here” also prevents discarded characters or truncation from looking like a real check.</p>
		<h2>Two machines can disagree</h2>
		<p>A verdict depends on the network the request came from: a different IP, user agent, region or TLS fingerprint can pass or fail a bot wall differently. The app records the moment and never presents a cached verdict as a promise.</p>
		<p>See the <a href="/about">About page</a> for source coverage and the <a href="/sources">source catalogue</a> for per-source rules.</p>`
	},
	{
		slug: 'rdap-vs-whois',
		title: 'RDAP vs WHOIS: how registry lookups work | Namecada',
		h1: 'RDAP vs WHOIS',
		description:
			'RDAP is the structured successor to WHOIS. Learn how registry RDAP status codes map to domain availability and why Namecada uses RDAP.',
		lead: 'RDAP (Registration Data Access Protocol) returns structured JSON registry data over HTTPS. It is replacing port-43 WHOIS for many TLDs and gives Namecada a cleaner availability signal: a record exists or it does not.',
		body: `
		<h2>What RDAP gives you</h2>
		<p>Each TLD registry publishes an RDAP base URL (for example Verisign for .com/.net, Google Registry for .dev/.app, Identity Digital for several TLDs). A request for <code>domain/&lt;name&gt;.&lt;tld&gt;</code> returns JSON with status and events when the name is registered, or HTTP 404 when the registry has no record.</p>
		<h2>How Namecada maps it</h2>
		<table class="data-table"><thead><tr><th>Registry response</th><th>Namecada verdict</th></tr></thead><tbody>
			<tr><td>HTTP 200 with a domain record</td><td>Taken</td></tr>
			<tr><td>HTTP 404 / no record</td><td>Available</td></tr>
			<tr><td>Other response, timeout or unreadable body</td><td>Unknown</td></tr>
		</tbody></table>
		<h2>What RDAP does not tell you</h2>
		<p>RDAP is registry state, not a registrar checkout. Premium pricing, reservations, redemption periods, registrar support and trademark clearance are still separate checks. RDAP can also omit some details for privacy; do not expect full registrant contact data.</p>
		<h2>Try it</h2>
		<p>Use the <a href="/domain-name-checker">domain name checker</a> across supported TLDs. Open a source page such as <a href="/sources/domain-com">.com</a> or <a href="/sources/domain-io">.io</a> to see the exact registry endpoint and caveats. For a broader checklist, read <a href="/guides/domain-availability-vs-registrability">domain availability vs registrability</a>.</p>`
	},
	{
		slug: 'privacy-on-device-name-checking',
		title: 'How Namecada checks names on your device | Namecada',
		h1: 'How Namecada checks names on your device',
		description:
			'Namecada sends checks directly from your device to each source, with no account and no Namecada server in between. Here is how the model works.',
		lead: 'Namecada is built so a name you are considering does not need to be sent to a central Namecada server. The app runs the Rust core on your device and talks directly to each source; the browser checker does the same for the sources a page is allowed to read.',
		body: `
		<h2>The architecture in one pass</h2>
		<ol class="steps">
			<li>You type a name once. The client builds requests for the selected sources.</li>
			<li>Each source is queried directly from your device; results stream into the report as they arrive.</li>
			<li>The report records the source’s verdict (available/taken/unknown/invalid); unknown is never cached.</li>
		</ol>
		<h2>What stays on your device</h2>
		<ul class="list">
			<li>Recent names and cached verdicts stay in local storage on your device; deleting the app removes them.</li>
			<li>The desktop app’s update check asks GitHub for a release and carries no name or history.</li>
			<li>No account, identifier or usage record is sent to Namecada.</li>
		</ul>
		<h2>What the browser can and cannot do</h2>
		<p>Browsers enforce CORS: a page can only read a source that sends the right CORS headers. In the current audit ${'99'} of 520 checked providers are reachable from the web checker; the app has no CORS boundary and runs all 520. See the <a href="/research/source-coverage-2026">source coverage report</a> for the numbers and <a href="/privacy">privacy notice</a> for site analytics and host logs.</p>
		<h2>Anonymous, cookieless analytics</h2>
		<p>The site uses self-hosted Umami analytics to count pageviews and aggregate actions without cookies, persistent identifiers or checked names. Query strings are excluded, and the host’s Caddy access logs strip query strings. You do not need a consent banner for this analytics setup.</p>
		<p>If you want to run the same checks from a coding agent, see the <a href="/mcp">MCP server</a>; it runs locally and has no Namecada backend.</p>`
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
				updated: UPDATED,
				breadcrumb: true
			}),
			article({
				path,
				headline: guide.h1,
				description: guide.description,
				datePublished: UPDATED,
				dateModified: UPDATED
			})
		),
		updated: UPDATED
	};
}

export const GUIDE_SLUGS = GUIDES.map((guide) => guide.slug);

export function guidesHub() {
	const path = '/guides';
	const title = 'Guides to checking name availability | Namecada';
	const description =
		'Practical guides on domain, username and package-name availability, verdicts and verifying a name before you commit.';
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
				updated: UPDATED,
				breadcrumb: true
			})
		),
		updated: UPDATED
	};
}
