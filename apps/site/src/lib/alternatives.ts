import { esc } from './layout';
import { UPDATED, CONTENT_UPDATED } from './constants';
import {
	organization,
	website,
	breadcrumbs,
	webPage,
	collectionPage,
	article,
	graph
} from './schema';
import RAW_ALTERNATIVES from '../content/alternatives.json' with { type: 'json' };

const CONTENT_DATE = 'CONTENT_UPDATED';
const resolveDate = (value: unknown): string | undefined =>
	typeof value !== 'string' ? undefined : value === CONTENT_DATE ? CONTENT_UPDATED : value;

const ALTERNATIVES = RAW_ALTERNATIVES.map((item) => ({
	...item,
	updated: resolveDate(item.updated),
	checked: resolveDate(item.checked)
}));

export const ALTERNATIVE_SLUGS = ALTERNATIVES.map((item) => item.slug);
export const UPDATED_ALTERNATIVE_SLUGS = ALTERNATIVES.filter((item) => item.updated).map(
	(item) => item.slug
);

function compareRows(item: (typeof ALTERNATIVES)[number]) {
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
			'Browser checker (112 sources), Android app (520), source catalogue, MCP server docs',
			c.extras
		]
	];
}

export function alternativePage(slug: string) {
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
