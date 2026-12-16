import { esc } from './layout.mjs';
import { UPDATED } from './constants.mjs';
import {
	organization,
	website,
	breadcrumbs,
	webPage,
	collectionPage,
	article,
	graph
} from './schema.mjs';

const ALTERNATIVES = [
	{
		slug: 'namechk',
		name: 'Namechk',
		title: 'Namechk alternative (2026): coverage and privacy | Namecada',
		h1: 'Namechk alternative',
		description:
			'Compare Namechk and Namecada: social handles and domains, package registries, Web3, privacy, CAPTCHA and verification limits. Checked December 2026.',
		summary:
			'Namechk is a long-running username and domain checker (about 100+ social sites and 36 domain options according to its own site). It is a good quick social sweep, but it is a hosted, CAPTCHA-gated lookup with two-state results and no package registries or Web3 names.',
		competitor: {
			domains: 'About 36 extensions (vendor claim)',
			handles: '100+ social sites (vendor claim)',
			packages: 'Not offered',
			web3: 'Not offered',
			privacy: 'Hosted service; requests run through the service',
			openSource: 'No',
			free: 'Free, CAPTCHA before a search',
			extras: 'Brand name generator and guides; results in a grid'
		},
		bestFor:
			'A quick old-school social-handle grid with a large brand name and domain suggestions for brainstorming.',
		namecadaWins:
			'Namecada combines domains (21 TLDs via RDAP), usernames, package registries and Web3 names in one report, runs checks directly from your device, has no CAPTCHA/account, exposes honest unknown/invalid verdicts, and its site and core are open source.',
		competitorWins:
			'Namechk covers some niche social networks and has years of brand recognition; its generator/guide pages are useful if you want name ideas alongside a social sweep.'
	},
	{
		slug: 'namecheckr',
		name: 'Namecheckr',
		title: 'Namecheckr alternative (2026): what still works | Namecada',
		h1: 'Namecheckr alternative',
		description:
			'Namecheckr’s checker has been reported offline or on a holding page during 2026. Compare alternatives and what to use for domains, handles and package names.',
		summary:
			'Namecheckr was a long-running combined social-handle and domain-availability checker. Multiple third-party checks during 2026 reported its checker unavailable or replaced by a one-line holding page, so treat current availability as uncertain.',
		competitor: {
			domains: 'Historically dozens of extensions; reported checker offline in 2026',
			handles: 'Historically about 34 social sites; status unclear in 2026',
			packages: 'Not offered',
			web3: 'Not offered',
			privacy: 'Historically hosted lookup',
			openSource: 'No',
			free: 'Historically free; checker reported unavailable in 2026',
			extras: 'Long-standing name; old bookmarks still point at it'
		},
		bestFor:
			'Nothing if the checker is offline. If it returns, it would be a simple social+domain grid with no package/Web3 coverage or privacy focus.',
		namecadaWins:
			'Namecada is live and maintained, checks 520 providers across domains, usernames, packages and Web3, reports unknown/invalid honestly, runs checks on-device, and is open source.',
		competitorWins:
			'Namecheckr had a simple one-page grid and brand recognition from earlier years. Confirm its current status yourself before relying on it.'
	},
	{
		slug: 'knowem',
		name: 'KnowEm',
		title: 'KnowEm alternative (2026): broad brand checks vs Namecada',
		h1: 'KnowEm alternative',
		description:
			'KnowEm historically checked hundreds of social networks and domains and sold registration services. Compare with Namecada for privacy and package/Web3 coverage.',
		summary:
			'KnowEm was known for very broad social-network and domain coverage plus paid profile-registration services and US trademark hints. During 2026, third-party checks reported knowem.com not resolving or being offline; verify current status before relying on it.',
		competitor: {
			domains: 'Historically 150+ domain extensions (vendor claim, unverified)',
			handles: 'Historically 500+ social sites (vendor claim, unverified)',
			packages: 'Not offered',
			web3: 'Not offered',
			privacy: 'Historically hosted lookup plus paid manual registration',
			openSource: 'No',
			free: 'Historically free basic search with paid packages; 2026 status reported offline',
			extras: 'Paid done-for-you signups and trademark hinting (historical)'
		},
		bestFor:
			'Agency-style bulk claiming if it is online, but verify status first; for live checks use a working tool.',
		namecadaWins:
			'Namecada is live, free, open source and private: checks run from your device, cover package registries and Web3 in addition to domains/handles, and clearly separate availability from legal/trademark clearance.',
		competitorWins:
			'If restored, KnowEm’s historical breadth of niche networks and paid manual registration service would still be useful for brand-protection campaigns; Namecada does not perform registrations or trademark searches.'
	},
	{
		slug: 'checkusernames',
		name: 'CheckUsernames',
		title: 'CheckUsernames alternative (2026) | Namecada',
		h1: 'CheckUsernames alternative',
		description:
			'CheckUsernames was a KnowEm-linked social-network checker. Read its reported 2026 status and compare Namecada for live multi-platform checks.',
		summary:
			'CheckUsernames was a KnowEm sister site advertising about 160 social networks. Third-party checks in 2026 reported server errors or an offline site; treat historical bookmarks as unreliable and use a live checker.',
		competitor: {
			domains: 'Not historically the focus',
			handles: 'Historically 160 social networks (archived claim, unverified)',
			packages: 'Not offered',
			web3: 'Not offered',
			privacy: 'Historically hosted lookup',
			openSource: 'No',
			free: 'Historically free; reported offline in 2026',
			extras: 'Old social-network grid'
		},
		bestFor: 'Likely nothing while offline; check status before using.',
		namecadaWins:
			'Namecada is a maintained, live checker covering domains, usernames, package registries and Web3 in one pass, with on-device checks, honest verdicts and open-source code.',
		competitorWins:
			'Historically it offered a very broad social-network list if all you wanted was a legacy username sweep; that is only useful if the site is available.'
	},
	{
		slug: 'namecheckly',
		name: 'Namecheckly',
		title: 'Namecheckly alternative (2026): domains and socials | Namecada',
		h1: 'Namecheckly alternative',
		description:
			'Compare Namecheckly (domains, social handles, app stores, AI ideas) with Namecada, including package registries, Web3, privacy and open source.',
		summary:
			'Namecheckly is a modern hosted checker covering domains, 20–30+ social platforms and app-store names, with AI name suggestions and affiliate registrar links. It has a large blog and per-platform tool pages; check its current coverage/pricing on its site.',
		competitor: {
			domains: '26 extensions in its checker (vendor claim; varies by page)',
			handles: 'About 20–30+ social platforms (vendor claim; varies)',
			packages: 'Not offered',
			web3: 'Not offered',
			privacy: 'Hosted service with analytics/affiliate links',
			openSource: 'No',
			free: 'Free, no signup (affiliate links)',
			extras: 'AI name ideas, app-store checks, bulk checker and extensive blog'
		},
		bestFor:
			'Founders who want name ideas, app-store name checks and affiliate registrar links in a polished hosted UI.',
		namecadaWins:
			'Namecada covers package registries and Web3 names as well as domains/handles, makes no registrar commissions, runs checks on your device with no account, is open source, and reports unknown/invalid without collapsing uncertainty.',
		competitorWins:
			'Namecheckly has app-store name checks, AI name suggestions, bulk search and a large library of name-idea articles that Namecada does not offer.'
	},
	{
		slug: 'namecheckup',
		name: 'NameCheckup',
		title: 'NameCheckup alternative (2026): platforms and limits | Namecada',
		h1: 'NameCheckup alternative',
		description:
			'Compare NameCheckup (major networks, 40+ domains, gaming checkers) with Namecada for package names, Web3, privacy and honest verdicts.',
		summary:
			'NameCheckup is a free hosted username checker covering major social networks, 40+ domain extensions and dedicated gaming-name pages (Roblox, Minecraft, Riot, Steam, Twitch and others). It flags invalid names and states it does not collect personal data when you search.',
		competitor: {
			domains: '40+ domain extensions (vendor claim)',
			handles: 'Major networks plus gaming pages',
			packages: 'Not offered',
			web3: 'Not offered',
			privacy: 'Hosted lookup; states no search-data collection',
			openSource: 'No',
			free: 'Free, no account',
			extras: 'Dedicated gaming/gametag checker pages'
		},
		bestFor:
			'Gamers looking for Roblox/Minecraft/Valorant/Steam/Twitch-style name checks and a simple social+domain grid.',
		namecadaWins:
			'Namecada adds package registries and Web3 names, runs the full registry on-device, exposes per-source rules/caveats and browser reachability, is open source, and is built for privacy, not hosted lookups.',
		competitorWins:
			'NameCheckup has dedicated gaming platform pages and checks 40+ domain extensions, which is broader on TLDs than Namecada’s current 21.'
	},
	{
		slug: 'instant-domain-search',
		name: 'Instant Domain Search',
		title: 'Instant Domain Search alternative (2026) | Namecada',
		h1: 'Instant Domain Search alternative',
		description:
			'Instant Domain Search checks 800+ domain extensions with bulk search and registrar prices. Compare with Namecada for usernames, packages, Web3 and privacy.',
		summary:
			'Instant Domain Search is a fast domain-only search tool covering 800+ extensions, bulk lists, aftermarket listings, registrar comparisons, AI name suggestions and MCP pages. Its transparent FAQ explains zone-file/EPP caveats. It is not a multi-platform username/package checker.',
		competitor: {
			domains: '800+ extensions, bulk up to thousands, aftermarket listings',
			handles: 'Not offered',
			packages: 'Not offered',
			web3: 'Not offered',
			privacy: 'Search runs against its own index/servers; affiliate/reseller model',
			openSource: 'No',
			free: 'Free search; registrar affiliate/referral revenue',
			extras: 'AI names, registrar price comparison, bulk, MCP pages, localized learn pages'
		},
		bestFor:
			'Deep domain-only research across hundreds of TLDs, bulk checks, aftermarket pricing and registrar comparison.',
		namecadaWins:
			'Namecada is the one-pass cross-category report: domains + usernames + package registries + Web3, on-device checks, no account, open source, and a privacy-first model with no registrar upsell.',
		competitorWins:
			'Instant Domain Search is much broader for domains (800+ extensions vs 21), faster for huge domain lists, shows registrar/aftermarket prices and has bulk/AI/MCP features Namecada lacks.'
	},
	{
		slug: 'freeusername',
		name: 'FreeUsername',
		title: 'FreeUsername alternative (2026): OSINT vs availability | Namecada',
		h1: 'FreeUsername alternative',
		description:
			'FreeUsername searches 3,450+ sites for public profiles and also checks domains. Compare it with Namecada’s availability report and privacy model.',
		summary:
			'FreeUsername is a broad username search/OSINT-style tool covering thousands of sites plus a handful of domains, with research and guides. It is useful for finding public profiles and mentions; Namecada is focused on whether a name can be claimed across registries, handles and Web3.',
		competitor: {
			domains: 'Seven common TLDs (vendor claim)',
			handles: '3,450+ sites (profile/search orientation)',
			packages: 'Not offered',
			web3: 'Not offered',
			privacy: 'Hosted search; claims not to store/log names',
			openSource: 'No',
			free: 'Free, no signup; CSV/JSON export',
			extras: 'OSINT profile lookup, research pages, guides, localization'
		},
		bestFor:
			'Finding public profiles/mentions of a username across a very long tail of sites (OSINT/presence research).',
		namecadaWins:
			'Namecada checks package registries and Web3 naming systems, runs checks from your device, validates platform-specific shapes, reports available/taken/unknown/invalid with source rules, and is open source.',
		competitorWins:
			'FreeUsername’s site breadth (3,450+ sites) and profile-search/OSINT features are far deeper than Namecada’s claim-availability checks, and it supports export/localization.'
	}
];

export const ALTERNATIVE_SLUGS = ALTERNATIVES.map((item) => item.slug);

function compareRows(item) {
	const c = item.competitor;
	return [
		['Domains', '21 TLDs via RDAP', c.domains],
		[
			'Usernames / handles',
			'467 checked handle sources across social/developer platforms',
			c.handles
		],
		[
			'Package registries',
			'24 checked package sources (npm, PyPI, crates.io, NuGet, RubyGems, Hex, pub.dev, JSR, Homebrew, …)',
			c.packages
		],
		[
			'Web3 names',
			'8 checked sources (ENS, SNS, Handshake, Namecoin, Lens, Farcaster, NFD, TON DNS)',
			c.web3
		],
		[
			'Privacy / on-device',
			'Checks run from your device; no account; no checked names sent to Namecada',
			c.privacy
		],
		['Open source', 'Yes (MIT OR Apache-2.0)', c.openSource],
		['Free / account', 'Free, no account, no CAPTCHA', c.free],
		[
			'Other',
			'Browser checker (99 sources), Android app (520), source catalogue, MCP server docs',
			c.extras
		]
	];
}

export function alternativePage(slug) {
	const item = ALTERNATIVES.find((x) => x.slug === slug);
	if (!item) return null;
	const path = `/alternatives/${item.slug}`;
	const crumbs = [
		{ name: 'Home', path: '/' },
		{ name: 'Alternatives', path: '/alternatives' },
		{ name: item.name, path }
	];
	const rows = compareRows(item)
		.map(
			([feature, namecada, competitor]) =>
				`<tr><td><strong>${esc(feature)}</strong></td><td>${esc(namecada)}</td><td>${esc(competitor)}</td></tr>`
		)
		.join('');
	const body = `
		<section class="content-section">
			<h2>Quick answer</h2>
			<p>${esc(item.summary)}</p>
			<p class="note">Checked on ${esc(UPDATED)} from the provider’s public site/listing and published comparisons. Tools change; verify the current product on its own site before choosing. Trademarks belong to their owners; Namecada is not affiliated with ${esc(item.name)}.</p>
		</section>
		<section class="content-section">
			<h2>Namecada vs ${esc(item.name)}</h2>
			<div class="table-scroll"><table class="data-table compare-table">
				<thead><tr><th>Feature</th><th>Namecada</th><th>${esc(item.name)}</th></tr></thead>
				<tbody>${rows}</tbody>
			</table></div>
		</section>
		<section class="content-section">
			<h2>Where each one fits</h2>
			<p><strong>Best for ${esc(item.name)}:</strong> ${esc(item.bestFor)}</p>
			<p><strong>Best for Namecada:</strong> ${esc(item.namecadaWins)}</p>
			<p><strong>Where ${esc(item.name)} may be better:</strong> ${esc(item.competitorWins)}</p>
		</section>
		<section class="content-section">
			<h2>Try a cross-category check</h2>
			<p>Use the <a href="/">name availability checker</a> or one of the category hubs: <a href="/domain-name-checker">domains</a>, <a href="/username-checker">usernames</a>, <a href="/package-name-checker">packages</a>, <a href="/web3-name-checker">Web3</a>. For the full source list see the <a href="/sources">source catalogue</a>.</p>
			<p>Read our <a href="/about">methodology and verdict semantics</a> or compare more tools on the <a href="/alternatives">alternatives hub</a>.</p>
		</section>`;
	return {
		path,
		title: item.title,
		description: item.description,
		h1: esc(item.h1),
		intro: `<p class="lead">${esc(item.summary)}</p>`,
		checker: null,
		breadcrumbs: crumbs,
		body,
		ogType: 'article',
		schema: graph(
			organization(),
			website(),
			breadcrumbs(crumbs, path),
			webPage({
				path,
				title: item.title,
				description: item.description,
				updated: UPDATED,
				breadcrumb: true
			}),
			article({
				path,
				headline: item.h1,
				description: item.description,
				datePublished: UPDATED,
				dateModified: UPDATED
			})
		),
		updated: UPDATED
	};
}

export function alternativesHub() {
	const path = '/alternatives';
	const title = 'Namecada alternatives and comparisons | Namecada';
	const description =
		'Compare Namecada with name checkers including Namechk, Namecheckr, KnowEm, Namecheckly and Instant Domain Search, with dated checks and honest limits.';
	const crumbs = [
		{ name: 'Home', path: '/' },
		{ name: 'Alternatives', path }
	];
	const items = ALTERNATIVES.map((item) => ({
		path: `/alternatives/${item.slug}`,
		name: `${item.name} alternative`
	}));
	return {
		path,
		title,
		description,
		h1: 'Compare Namecada',
		intro:
			'<p class="lead">Dated, factual comparisons of the name checkers people ask about. We include where another tool is the better fit.</p>',
		breadcrumbs: crumbs,
		body: `<section class="content-section"><ul class="card-grid">${ALTERNATIVES.map(
			(item) =>
				`<li class="card"><a href="/alternatives/${item.slug}"><strong>${esc(item.name)} alternative</strong><span>${esc(item.description)}</span></a></li>`
		).join(
			''
		)}</ul></section><section class="content-section"><h2>How we compare</h2><p>Each page is checked on the date shown and separates facts (coverage, privacy, pricing) from judgement (“best for”). Competitor features and availability change, and several 2026 reports describe old checkers going offline; verify on the provider’s own site before relying on it.</p></section>`,
		schema: graph(
			organization(),
			website(),
			breadcrumbs(crumbs, path),
			collectionPage({ path, title, description, items, updated: UPDATED, breadcrumb: true })
		),
		updated: UPDATED
	};
}
