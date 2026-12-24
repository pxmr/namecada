import { load } from './data';
import { sourcePagesByCategory } from './source-pages-index';
import { esc } from './layout';
import { UPDATED, CONTENT_UPDATED } from './constants';
import { organization, website, breadcrumbs, collectionPage, webPage, graph } from './schema';
import type { CategoryId, CategorySummary, SiteData, SitePage } from './types';

interface HubDefinition {
	path: string;
	title: string;
	h1: string;
	description: string;
	lead: string;
	body: (data: SiteData) => string;
}

const categorySummary = (data: SiteData, id: CategoryId): CategorySummary =>
	data.byCategory.find((item) => item.id === id)!;

const HUBS: Record<CategoryId, HubDefinition> = {
	domains: {
		path: '/domain-name-checker',
		title: 'Domain name availability checker | Namecada',
		h1: 'Domain name availability checker',
		description:
			'Check a domain across 21 TLDs using live registry RDAP responses, alongside usernames, package names and Web3 names in one pass.',
		lead: 'A domain availability checker asks the registry whether a name has a record. Namecada checks 21 TLDs through RDAP and reports available, taken, unknown and invalid honestly, without pretending a registry answer is a price quote.',
		body: (data) => `
		<section class="content-section quick-answer">
			<h2>Quick answer</h2>
			<p>To check if a domain is available, query the registry for the exact TLD through RDAP and then confirm the price and status at a registrar. No record does not guarantee standard registration: a free domain can still be premium or reserved, and a taken one may be for sale.</p>
			<p>Namecada checks ${data.tlds.length} TLDs through RDAP and reports available, taken, unknown and invalid honestly. Checking a brand or project name? It can also check <a href="/username-checker">usernames</a>, <a href="/package-name-checker">package names</a> and <a href="/web3-name-checker">Web3 names</a> in the same pass.</p>
		</section>
		<section class="content-section">
			<h2>What this checker covers</h2>
			<p>Namecada checks <strong>${data.tlds.length} TLDs</strong> through each registry’s RDAP service: ${data.tlds.map((tld) => `.${esc(tld)}`).join(', ')}. These are the live registry endpoints the app uses; a browser check works for the TLDs whose registries send CORS headers.</p>
			<p>Start with a common extension below, or see all ${data.total} listed sources in the <a href="/sources">source catalogue</a>.</p>
			${sourceList('domains')}
		</section>
		<section class="content-section">
			<h2>What the verdicts mean for domains</h2>
			<table class="data-table">
				<thead><tr><th>Verdict</th><th>Meaning</th></tr></thead>
				<tbody>
					<tr><td><strong>Available</strong></td><td>The registry answered with no record for this label. It may still be premium, reserved or unavailable under registry policy.</td></tr>
					<tr><td><strong>Taken</strong></td><td>The registry has a record. The domain may be active, parked, expired in redemption, or listed for sale.</td></tr>
					<tr><td><strong>Unknown</strong></td><td>The registry was unreachable, rate-limited or gave an unreadable response. Unknown is never cached.</td></tr>
					<tr><td><strong>Invalid</strong></td><td>The label breaks length/character rules for that source and cannot exist there as typed.</td></tr>
				</tbody>
			</table>
		</section>
		<section class="content-section">
			<h2>Registry state is not registrability</h2>
			<p>RDAP tells you what the registry currently records. It does not tell you the registrar price, renewal cost, trademark risk or whether someone will sell a taken name. A “free” answer can still be a premium name; a “taken” name can be for sale. Always confirm at a registrar before committing.</p>
			<p>Read <a href="/guides/domain-availability-vs-registrability">domain availability vs registrability</a> and <a href="/guides/rdap-vs-whois">RDAP vs WHOIS</a> for the details.</p>
		</section>
		${qa([
			[
				'How many TLDs does Namecada check?',
				`Namecada currently checks ${data.tlds.length} TLDs: ${data.tlds.map((tld) => `.${esc(tld)}`).join(', ')}. Each is a separate RDAP provider.`
			],
			[
				'Why does a domain show available but cost more at a registrar?',
				'Registry availability can include premium or reserved names. The registry only says whether a record exists; the registrar sets the registration/renewal price.'
			],
			[
				'Why are some .dev or short names invalid?',
				'Each source has its own length and character rules. Namecada reports invalid and does not check a different spelling you did not ask for.'
			]
		])}
		${related([
			['/guides/how-to-check-domain-availability', 'How to check if a domain name is available'],
			['/guides/domain-availability-vs-registrability', 'Domain availability vs registrability'],
			['/alternatives/instant-domain-search', 'Namecada vs Instant Domain Search']
		])}`
	},
	handles: {
		path: '/username-checker',
		title: 'Username availability checker | Namecada',
		h1: 'Username availability checker',
		description:
			'Check one username across social networks, developer platforms and creator sites, with clear available, taken, unknown and invalid verdicts.',
		lead: 'A username availability checker tests one handle across the places you might claim it. Namecada checks hundreds of username and profile sources in one pass and tells you the difference between available, taken, unknown and invalid.',
		body: (data) => `
		<section class="content-section quick-answer">
			<h2>Quick answer</h2>
			<p>To check if a username is available, screen one handle across the platforms that matter and confirm the important ones inside each platform’s own signup. A missing profile or 404 is not proof the handle is free: platforms can reserve names, hide private or suspended accounts, or block automated checks.</p>
			<p>Namecada checks ${categorySummary(data, 'handles').checked} username and handle sources and reports available, taken, unknown and invalid honestly; <strong>unknown</strong> is never treated as free. Checking a brand or project name? It can also check <a href="/domain-name-checker">domains</a>, <a href="/package-name-checker">package names</a> and <a href="/web3-name-checker">Web3 names</a> in the same pass.</p>
		</section>
		<section class="content-section">
			<h2>What this checker covers</h2>
			<p>Namecada lists ${categorySummary(data, 'handles').total} username and handle sources, with ${categorySummary(data, 'handles').checked} checked providers. That includes social networks, creator platforms, developer sites and gaming names. The browser checker only covers sources whose endpoints allow CORS; the app covers all checked sources.</p>
			${sourceList('handles')}
		</section>
		<section class="content-section">
			<h2>Platform URLs lie differently</h2>
			<p>Some platforms return 200 for every profile URL, some expose a clean 404, some use an API, and some hide reserved or suspended accounts. Namecada reads the specific signal each source exposes and does not assume that “not 404” means free.</p>
			<table class="data-table">
				<thead><tr><th>Verdict</th><th>Meaning for a handle</th></tr></thead>
				<tbody>
					<tr><td><strong>Available</strong></td><td>The platform’s response looks free. That is a lead, not a reservation; the signup form is final.</td></tr>
					<tr><td><strong>Taken</strong></td><td>The platform answered that the name exists or cannot be claimed. It does not prove the account is active.</td></tr>
					<tr><td><strong>Unknown</strong></td><td>A block, rate limit or ambiguous body; never treated as free and never cached.</td></tr>
					<tr><td><strong>Invalid</strong></td><td>Too short, too long or the wrong characters for that platform.</td></tr>
				</tbody>
			</table>
		</section>
		<section class="content-section">
			<h2>Before you build a brand on a handle</h2>
			<p>Platforms reserve names, hold released handles and sometimes hide private or suspended accounts. Confirm the one or two handles that matter inside the platform’s own signup, and remember that availability is not trademark or legal clearance.</p>
			<p>Read <a href="/guides/how-to-check-username-availability">how to check username availability across platforms</a> and <a href="/guides/why-a-username-looks-free-but-is-taken">why a username looks free but is taken</a>.</p>
		</section>
		${qa([
			[
				'Can I check Instagram, Roblox, Discord or Minecraft usernames?',
				'Namecada includes those sources and many more. Some platforms block browser CORS, so the web checker covers a subset; the Android/desktop app checks all checked providers.'
			],
			[
				'Why does the browser checker cover fewer sources?',
				`The web checker can only read CORS-open sources (${data.web} of ${data.checked} in the current audit). The app has no browser CORS limit and reaches all ${data.checked}.`
			],
			[
				'Is an available username guaranteed to be registrable?',
				'No. Platforms can reserve names, block signup or hide accounts. Treat the result as a strong lead and confirm in the platform signup.'
			]
		])}
		${related([
			[
				'/guides/how-to-check-username-availability',
				'How to check username availability across platforms'
			],
			['/guides/why-a-username-looks-free-but-is-taken', 'Why a username looks free but is taken'],
			['/alternatives/namechk', 'Namechk alternative comparison']
		])}`
	},
	packages: {
		path: '/package-name-checker',
		title: 'Package name availability checker | Namecada',
		h1: 'Package name availability checker',
		description:
			'Check package names on npm, PyPI, crates.io, NuGet, RubyGems, Hex, pub.dev, Homebrew, JSR and more in one pass.',
		lead: 'Package name availability matters before you publish a library, CLI or service. Namecada checks package registries alongside domains and handles, so you can spot collisions before writing the release post.',
		body: (data) => `
		<section class="content-section quick-answer">
			<h2>Quick answer</h2>
			<p>To check if a package name is available, look it up in each registry that matters (npm, PyPI, crates.io, NuGet, RubyGems and others) before publishing. A missing record is a lead, not a reservation: ownership, publish policies, scopes and registry naming rules still apply.</p>
			<p>Namecada checks ${categorySummary(data, 'packages').checked} package sources and reports available, taken, unknown and invalid honestly. For ecosystem traps, read <a href="/guides/package-name-availability-for-developers">package name availability for developers</a>; to check a whole brand, it also covers <a href="/domain-name-checker">domains</a>, <a href="/username-checker">usernames</a> and <a href="/web3-name-checker">Web3 names</a>.</p>
		</section>
		<section class="content-section">
			<h2>Registries covered</h2>
			<p>Namecada lists ${categorySummary(data, 'packages').total} package sources, with ${categorySummary(data, 'packages').checked} checked providers across language ecosystems and package managers. Each registry has its own naming rules, normalisation and namespaces.</p>
			${sourceList('packages')}
		</section>
		<section class="content-section">
			<h2>Names are not always compared literally</h2>
			<p>PyPI normalises punctuation, crates.io treats hyphens and underscores carefully, npm scopes are composite, and CocoaPods resolves pod names case-insensitively on its website. Namecada reports the source’s answer for the label you entered; check close spellings too when the ecosystem normalises them.</p>
			<table class="data-table">
				<thead><tr><th>Verdict</th><th>Meaning for a package</th></tr></thead>
				<tbody>
					<tr><td><strong>Available</strong></td><td>The registry has no package record at check time. It is not a reservation; publish policy still applies.</td></tr>
					<tr><td><strong>Taken</strong></td><td>A package record exists; it may be old, yanked, deprecated or owned by someone else.</td></tr>
					<tr><td><strong>Unknown</strong></td><td>The registry was unreachable, rate-limited or gave an unexpected shape.</td></tr>
					<tr><td><strong>Invalid</strong></td><td>The label cannot exist there under its character/length rules.</td></tr>
				</tbody>
			</table>
		</section>
		<section class="content-section">
			<h2>For developers and AI coding agents</h2>
			<p>Check names before creating a repository or publishing a package. Read <a href="/guides/package-name-availability-for-developers">package name availability for developers</a> for ecosystem-specific traps. If your editor or assistant supports MCP, the <a href="/mcp">local-first Namecada MCP server</a> lets an agent run checks from your machine without sending the name to us.</p>
		</section>
		${qa([
			[
				'Does a package name check cover scoped npm packages?',
				'This row checks unscoped npm package names. Scoped packages (@scope/name) and npm organisations are composite/separate namespaces; use the source catalogue to see what each provider covers.'
			],
			[
				'Why does RubyGems or CocoaPods say browser-only?',
				'Those registries do not send CORS headers, so a web page cannot read them. The Namecada app performs the same check directly from your device.'
			],
			[
				'Is a free package name reserved for me?',
				'No. You must register/publish it on the ecosystem itself; policies, ownership and prefix reservations still apply.'
			]
		])}
		${related([
			[
				'/guides/package-name-availability-for-developers',
				'Package name availability for developers'
			],
			['/mcp', 'Namecada MCP server for AI agents'],
			['/guides/what-unknown-and-invalid-mean', 'What unknown and invalid mean']
		])}`
	},
	web3: {
		path: '/web3-name-checker',
		title: 'Web3 name availability checker | Namecada',
		h1: 'Web3 name availability checker',
		description:
			'Check names on ENS, Solana Name Service, Handshake, Namecoin, Lens, Farcaster and other Web3 naming systems.',
		lead: 'Web3 naming systems are separate registries with their own resolution rules, fees and wallets. Namecada checks several of them in the same pass as domains, usernames and packages, with clear caveats about paid registration.',
		body: (data) => `
		<section class="content-section quick-answer">
			<h2>Quick answer</h2>
			<p>To check if a Web3 name is available, query the naming system’s own resolver or registry for the exact name and confirm in its official app or wallet. An available result is not a reservation or price quote: many names require a paid on-chain transaction, auction bid or rent.</p>
			<p>Namecada checks ${categorySummary(data, 'web3').checked} Web3 naming sources and reports available, taken, unknown and invalid honestly. It can also check <a href="/domain-name-checker">domains</a>, <a href="/username-checker">usernames</a> and <a href="/package-name-checker">package names</a> in the same pass.</p>
		</section>
		<section class="content-section">
			<h2>Naming systems covered</h2>
			<p>Namecada lists ${categorySummary(data, 'web3').total} Web3 naming sources, with ${categorySummary(data, 'web3').checked} checked providers. Each system resolves on a different network and many require a paid transaction or auction.</p>
			${sourceList('web3')}
		</section>
		<section class="content-section">
			<h2>What an available result means</h2>
			<p>These checks query public resolvers, explorers or APIs. A free result means the queried endpoint found no record for the label at check time; it is not a reservation, price quote or guarantee that a wallet can mint it. Many names are available on-chain but cost network fees, rent or auction bids, and some short names are auctioned separately.</p>
		</section>
		<section class="content-section">
			<h2>Confirm on the network before spending</h2>
			<p>Always verify the name in the official app or wallet for that chain. Namecada’s input rules are intentionally basic, so Unicode or chain-specific formats may need a direct check. This is not financial or legal advice.</p>
		</section>
		${qa([
			[
				'Are ENS, SNS and Handshake names checked the same way?',
				'No. Each source has its own resolver, endpoint and response shape; the individual source pages explain the method and verdict rule.'
			],
			[
				'Do Web3 checks cost anything?',
				'Checking is free. Registering/minting a name usually costs network fees or a purchase price in the chain’s token.'
			],
			[
				'Why might a name show available and still fail to register?',
				'Resolvers can be out of date, names can be reserved/auctioned, or the format may be outside simple ASCII input. Confirm in the official registry app.'
			]
		])}
		${related([
			['/sources', 'Full source catalogue'],
			['/guides/how-to-check-domain-availability', 'How to check a name before you commit'],
			['/alternatives/namechk', 'Namechk alternative']
		])}`
	}
};

function sourceList(category: CategoryId) {
	const pages = sourcePagesByCategory(category);
	if (!pages.length) return '';
	return `<ul class="card-grid">${pages
		.map(
			(item) =>
				`<li class="card"><a href="/sources/${item.slug}"><strong>${esc(item.platformName)}</strong><span>${esc(item.h1)}</span></a></li>`
		)
		.join('')}</ul>`;
}

function qa(items: [string, string][]) {
	return `<section class="content-section"><h2>Questions</h2>${items
		.map(([q, a]) => `<details class="qa"><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`)
		.join('')}</section>`;
}

function related(items: [string, string][]) {
	return `<section class="content-section"><h2>Related reading</h2><ul class="link-list">${items
		.map(([href, label]) => `<li><a href="${href}">${esc(label)}</a></li>`)
		.join('')}</ul></section>`;
}

export async function hubPage(id: string): Promise<SitePage | null> {
	const hubId = id as CategoryId;
	const def = HUBS[hubId];
	if (!def) return null;
	const data = await load();
	const cat = data.byCategory.find((item) => item.id === id);
	const crumbs = [
		{ name: 'Home', path: '/' },
		{ name: def.h1, path: def.path }
	];
	const items = [
		{ path: def.path, name: def.h1 },
		...sourcePagesByCategory(hubId).map((item) => ({
			path: `/sources/${item.slug}`,
			name: item.h1
		}))
	];
	return {
		path: def.path,
		title: def.title,
		description: def.description,
		h1: esc(def.h1),
		intro: `<p class="lead">${esc(def.lead)}</p>`,
		checker: hubId,
		breadcrumbs: crumbs,
		body: def.body(data),
		schema: graph(
			organization(),
			website(),
			breadcrumbs(crumbs, def.path),
			collectionPage({
				path: def.path,
				title: def.title,
				description: def.description,
				items,
				updated: CONTENT_UPDATED,
				breadcrumb: true
			}),
			webPage({
				path: def.path,
				title: def.title,
				description: def.description,
				updated: CONTENT_UPDATED
			})
		),
		updated: CONTENT_UPDATED,
		categoryCount: cat
	};
}

export const HUB_IDS = Object.keys(HUBS);
