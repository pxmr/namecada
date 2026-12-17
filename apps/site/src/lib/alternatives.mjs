import { esc } from './layout.mjs';
import { UPDATED, CONTENT_UPDATED } from './constants.mjs';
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
		updated: CONTENT_UPDATED,
		title: 'Namechk alternatives (2026): compare checkers | Namecada',
		h1: 'Namechk alternatives',
		description:
			'Compare Namechk alternatives by coverage, domains, package registries, Web3, privacy, CAPTCHA and open-source limits. Checked December 2026.',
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
			'Namechk covers some niche social networks and has years of brand recognition; its generator/guide pages are useful if you want name ideas alongside a social sweep.',
		choiceIntro:
			'Pick by the job you need: a social-only sweep, broad OSINT discovery, deep domain research, or one cross-namespace availability report.',
		choices: [
			{
				name: 'Namecada',
				href: '/',
				bestFor:
					'Domains + usernames + package registries + Web3 in one pass; local-first, no account, open source.',
				limits:
					'21 RDAP TLDs, not Namechk’s claimed 36 or Instant Domain Search’s 800+; no trademark/company checks.'
			},
			{
				name: 'FreeUsername',
				href: '/alternatives/freeusername',
				bestFor:
					'Very broad username/site coverage (3,450+ sites by vendor claim) and OSINT-style profile discovery.',
				limits:
					'Primarily profile/site search rather than claimability across packages/Web3; hosted service.'
			},
			{
				name: 'NameCheckup',
				href: '/alternatives/namecheckup',
				bestFor:
					'Simple major-network social check plus 40+ domain extensions and dedicated gaming pages.',
				limits: 'No package registries or Web3; hosted lookup.'
			},
			{
				name: 'Instant Domain Search',
				href: '/alternatives/instant-domain-search',
				bestFor:
					'Deep domain-only research across 800+ extensions, bulk checks, aftermarket/registrar pricing and MCP pages.',
				limits: 'Domains only; no usernames, package names or Web3.'
			},
			{
				name: 'Namechk itself',
				href: null,
				bestFor:
					'Familiar 100+ social grid and 30+ domain claim with name-idea content, if a CAPTCHA is acceptable.',
				limits: 'Hosted, CAPTCHA-gated, two-state results and no package registries or Web3.'
			}
		]
	},
	{
		slug: 'namecheckr',
		name: 'Namecheckr',
		updated: CONTENT_UPDATED,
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
			'Namecheckr had a simple one-page grid and brand recognition from earlier years. Confirm its current status yourself before relying on it.',
		choiceIntro:
			'If Namecheckr is down, choose a live tool by what you need to check. Verify the competitor’s current status before relying on it.',
		choices: [
			{
				name: 'Namecada',
				href: '/',
				bestFor:
					'One name across domains, usernames, package registries and Web3; local-first, no account, open source.',
				limits: '21 RDAP TLDs; no trademark/company clearance; 99 sources in the browser subset.'
			},
			{
				name: 'NameCheckup',
				href: '/alternatives/namecheckup',
				bestFor:
					'Closest simple social+domain replacement with major networks, 40+ extensions and gaming pages.',
				limits: 'Hosted lookup; no package registries or Web3.'
			},
			{
				name: 'Namechk',
				href: '/alternatives/namechk',
				bestFor: 'Familiar 100+ social/30+ domain grid with brand-name suggestions.',
				limits: 'CAPTCHA-gated and no packages/Web3; read the Namechk alternatives comparison.'
			},
			{
				name: 'Namecheckly',
				href: '/alternatives/namecheckly',
				bestFor:
					'Modern hosted checker with socials, domains, app-store names, AI ideas and a large blog.',
				limits: 'No package registries or Web3; hosted/affiliate model.'
			},
			{
				name: 'WhatsMyName / Sherlock',
				href: null,
				bestFor:
					'OSINT account discovery: finding where a username already exists across many sites.',
				limits:
					'Discovery, not availability checking; a missing profile does not prove a name is claimable.'
			}
		]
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
	},
	{
		slug: 'handle-tools',
		name: 'Handle.tools',
		updated: CONTENT_UPDATED,
		checked: CONTENT_UPDATED,
		title: 'Handle.tools alternative (2026): bulk handles vs cross-namespace | Namecada',
		h1: 'Handle.tools alternative',
		description:
			'Compare Handle.tools (social/developer handles, domains, bulk, identity features) with Namecada for packages, Web3, privacy and open source.',
		summary:
			'Handle.tools is a hosted username and domain checker covering social and developer platforms plus domain extensions, with a free no-sign-up search, bulk checks and generators. It is useful for a quick handle sweep and domain search; it is hosted and does not combine full package registries and Web3 naming systems in its main check.',
		competitor: {
			domains: '15 extensions per search; Domain search covers 150+ (vendor claim)',
			handles: '46 social platforms (44 live per site FAQ; vendor claim)',
			packages: 'Separate npm name checker tool; not full package registries in the main search',
			web3: 'Farcaster handle listed; no dedicated Web3 naming registry checks',
			privacy: 'Hosted lookup; site claims searches are not stored',
			openSource: 'No',
			free: 'Free, no sign-up; Pro from $4/mo planned (launching soon)',
			extras:
				'Bulk username (5 free), username/domain search, identity score, 97 tool pages, generators; API/MCP promised for Pro'
		},
		bestFor:
			'A fast free social/developer handle sweep, bulk ideas and a large library of name tools/generators in a hosted UI.',
		namecadaWins:
			'Namecada combines domains (21 RDAP TLDs), usernames, package registries and Web3 names in one report, runs checks from your device with no account, is open source, and separates available/taken/unknown/invalid with source rules.',
		competitorWins:
			'Handle.tools covers 46 social platforms and 15 domains per search (150+ extensions in Domain search), bulk checks, identity score, generators and 97 tool pages; its main product is hosted and does not combine broad package/Web3 coverage like Namecada.'
	},
	{
		slug: 'namecheq',
		name: 'NameCheq',
		updated: CONTENT_UPDATED,
		checked: CONTENT_UPDATED,
		title: 'NameCheq alternative (2026): app stores and paid plans | Namecada',
		h1: 'NameCheq alternative',
		description:
			'Compare NameCheq (platforms/domains/app stores, limited free tier, paid plans) with Namecada for packages, Web3, privacy and open source.',
		summary:
			'NameCheq is a hosted name checker advertising 45+ destinations across domains, social, creator, developer, app-store and product platforms, with a limited free tier and Pro/Business plans. It is useful for checking brand names across many destinations; it is hosted and paid, with bulk/API features on paid plans.',
		competitor: {
			domains: '15 extensions listed; free tier only .com, .io and X checks',
			handles:
				'45+ platforms incl social, creator, developer, app stores and product platforms (Pro/Business unlock most)',
			packages: 'Lists npm, PyPI, Hugging Face and Docker Hub under developer platforms (Pro)',
			web3: 'Lists Unstoppable (Pro); verify current coverage',
			privacy: 'Hosted lookup with paid plans',
			openSource: 'No',
			free: 'Free tier limited to .com/.io/X; Pro from $3.99/mo billed annually or $5.99 monthly; Business from $11.99/mo; 30-day pass $7.99',
			extras:
				'Bulk checking/export, priority speed, API access & team workspace on Business, brand monitoring, app-store names; labels unconfirmed results unknown'
		},
		bestFor:
			'A hosted UI with app-store and developer destinations, bulk comparison and API/team options on paid plans.',
		namecadaWins:
			'Namecada combines 21 RDAP TLDs, usernames, package registries and Web3 names in one report with no account, local-first checks, open-source code, per-source rules and a free source catalogue; it requires no subscription.',
		competitorWins:
			'NameCheq offers 15 domain extensions, 45+ destinations (including app stores and developer platforms), bulk checking/export, API/team workspace and brand monitoring on paid plans. It also labels unconfirmed results unknown; Namecada differentiates on free/no-account/local-first/open-source and its 21-TLD RDAP/package/Web3 coverage.'
	},
	{
		slug: 'instant-username-search',
		name: 'Instant Username Search',
		updated: CONTENT_UPDATED,
		checked: CONTENT_UPDATED,
		title: 'Instant Username Search alternative (2026): speed vs coverage | Namecada',
		h1: 'Instant Username Search alternative',
		description:
			'Compare Instant Username Search (fast social username lookup, open source) with Namecada for domains, packages, Web3 and local-first checks.',
		summary:
			'Instant Username Search is a free, lightweight, open-source checker that tests username availability across more than 100 social media sites as you type. It is useful for quickly trying handle ideas; it is social-media focused and does not cover package registries or Web3 names.',
		competitor: {
			domains: 'Not a focus (social media username search)',
			handles: '100+ social media sites (site description)',
			packages: 'Not offered',
			web3: 'Not offered',
			privacy: 'Hosted lookup with ads/analytics scripts; open-source repository; no account',
			openSource: 'Yes (github.com/instantusername/instant-username-search)',
			free: 'Free, no account',
			extras: 'Instant as-you-type results; lightweight simple interface'
		},
		bestFor:
			'Quickly trying several username ideas across 100+ social media sites with a fast, minimal interface.',
		namecadaWins:
			'Namecada adds domains (21 RDAP TLDs), package registries and Web3 names, validates source-specific rules, runs checks from your device with no account, is open source, and reports available/taken/unknown/invalid with source caveats.',
		competitorWins:
			'Instant Username Search checks 100+ social sites as you type with a very light simple UI and open-source code. Namecada covers broader namespaces and source-specific rules; Instant Username Search is faster and simpler for quick social username brainstorming.'
	},
	{
		slug: 'brandsnag',
		name: 'BrandSnag',
		updated: CONTENT_UPDATED,
		checked: CONTENT_UPDATED,
		title: 'BrandSnag alternative (2026): name ideas vs availability | Namecada',
		h1: 'BrandSnag alternative',
		description:
			'Compare BrandSnag (brand names, usernames, domains, name alternatives) with Namecada for packages, Web3, privacy and honest verdicts.',
		summary:
			'BrandSnag is a hosted checker for brand names, social usernames, gaming handles and domains, with alternative-name tips and generators. It is aimed at founders, creators and gamers browsing names; it is hosted and does not provide Namecada’s local-first cross-namespace report or package coverage.',
		competitor: {
			domains: 'Includes domain availability checks (coverage varies)',
			handles:
				'Social channels (Facebook, Twitter, Instagram, TikTok, Reddit, Twitch, YouTube, Pinterest, Snapchat and more) and gaming usernames (per site)',
			packages: 'Not offered',
			web3: 'ENS domain check listed among site tools; no broad Web3 registry checks',
			privacy: 'Hosted service with account/sign-in options and an Upgrade plan',
			openSource: 'No',
			free: 'Free basic tool; paid Upgrade option listed',
			extras:
				'Alternative-name tips, generators (gamertag, username, domain, blog, email, podcast), multi-language UI'
		},
		bestFor:
			'Founders or creators who want alternate brand-name ideas, gaming usernames and basic social/domain screening in one lightweight flow.',
		namecadaWins:
			'Namecada covers domains (21 RDAP TLDs), usernames, package registries and Web3 names in one pass, requires no account, runs checks on-device, is open source, and reports available/taken/unknown/invalid with source rules and caveats.',
		competitorWins:
			'BrandSnag focuses on brand/persona/gaming name search with free checks, alternative-name tips and many name generators; Namecada checks a broader set of registries but does not generate name ideas.'
	}
];

export const ALTERNATIVE_SLUGS = ALTERNATIVES.map((item) => item.slug);
export const UPDATED_ALTERNATIVE_SLUGS = ALTERNATIVES.filter((item) => item.updated).map(
	(item) => item.slug
);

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
	const updated = item.updated ?? UPDATED;
	const checked = item.checked ?? UPDATED;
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
	const choiceRows = item.choices
		? item.choices
				.map(
					(choice) =>
						`<tr><td><strong>${
							choice.href
								? `<a href="${esc(choice.href)}">${esc(choice.name)}</a>`
								: esc(choice.name)
						}</strong></td><td>${esc(choice.bestFor)}</td><td>${esc(choice.limits)}</td></tr>`
				)
				.join('')
		: '';
	const choices = item.choices
		? `<section class="content-section"><h2>Which alternative should you choose?</h2><p>${esc(item.choiceIntro ?? '')}</p><div class="table-scroll"><table class="data-table"><thead><tr><th>Alternative</th><th>Best for</th><th>Limits to know</th></tr></thead><tbody>${choiceRows}</tbody></table></div></section>`
		: '';
	const body = `
		<section class="content-section">
			<h2>Quick answer</h2>
			<p>${esc(item.summary)}</p>
			<p class="note">Checked on ${esc(checked)} from the provider’s public site/listing and published comparisons. Tools change; verify the current product on its own site before choosing. Trademarks belong to their owners; Namecada is not affiliated with ${esc(item.name)}.</p>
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
		${choices}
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
				updated,
				breadcrumb: true
			}),
			article({
				path,
				headline: item.h1,
				description: item.description,
				datePublished: updated,
				dateModified: updated
			})
		),
		updated
	};
}

export function alternativesHub() {
	const path = '/alternatives';
	const title = 'Namecada alternatives and comparisons | Namecada';
	const description =
		'Compare Namecada with Namechk, Namecheckr, KnowEm, NameCheckup, Handle.tools, NameCheq, FreeUsername and other name checkers, with dated checks and honest limits.';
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
