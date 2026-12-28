import { sourcePagesByCategory } from './source-pages-index';
import { SOURCE_COPY, MANUAL_CHECKS } from './source-copy';
import { catalogue } from './data';
import { categoryOf, CATEGORY_META } from './categories';
import { handleGroupLabel } from './handle-groups';
import { esc } from './layout';
import { UPDATED, CONTENT_UPDATED } from './constants';
import { organization, website, breadcrumbs, webPage, graph } from './schema';
import type { CategoryId, SitePage, SourceRow } from './types';

export const SOURCE_PAGES = SOURCE_COPY.map((copy) => ({
	...copy,
	slug: copy.sourceId.replaceAll('.', '-')
}));

export const SOURCE_PAGE_SLUGS = SOURCE_PAGES.map((page) => page.slug);

const bySlug = new Map(SOURCE_PAGES.map((page) => [page.slug, page]));

export { sourcePagesByCategory };

const CHARS: Record<string, string> = {
	ldh: 'letters, digits and hyphens',
	underscore: 'letters, digits, underscores and hyphens',
	handle: 'letters, digits, dots, underscores and hyphens'
};

function paidLabel(paid: boolean) {
	return paid ? 'Paid registration' : 'Free to register';
}

function reachLabel(verdict: string | null) {
	switch (verdict) {
		case 'readable':
			return 'Readable from the browser checker';
		case 'blocked':
			return 'Needs the app or extension (CORS blocked in browsers)';
		case 'preflight':
			return 'Needs the app or extension (browser preflight not supported)';
		case 'doh':
			return 'Needs the app or extension (DNS lookup)';
		case 'error':
			return 'Needs the app or extension (audit transport error)';
		default:
			return 'Not audited';
	}
}

function limitsLabel(row: SourceRow) {
	const parts = [];
	if (row.minLength > 0) parts.push(`minimum ${row.minLength} characters`);
	if (row.maxLength > 0) parts.push(`maximum ${row.maxLength} characters`);
	if (parts.length === 0) parts.push('no documented length limit');
	if (row.caseSensitive) parts.push('case-sensitive');
	return parts.join('; ');
}

function requestLabel(row: SourceRow) {
	if (row.spec) {
		return `${row.spec.accept ? `${row.spec.accept} ` : ''}request to the provider (status ${row.spec.available.join('/')} available, ${row.spec.taken.join('/')} taken)`;
	}
	if (row.rdap) return `RDAP request to ${row.rdap.base} for the .${row.rdap.tld} registry`;
	return 'Custom provider in the Namecada core (see the source catalogue)';
}

export function sourcePage(slug: string): SitePage | null {
	const copy = bySlug.get(slug);
	if (!copy) return null;
	const cat = catalogue();
	const row = cat.byId.get(copy.sourceId);
	if (!row || !row.checked) return null;

	const category = categoryOf(row);
	const meta = CATEGORY_META.find((item) => item.id === category) ?? CATEGORY_META[0];
	const path = `/sources/${copy.slug}`;
	const title = `${copy.h1} | Namecada`;
	const description = copy.summary;
	const crumbs = [
		{ name: 'Home', path: '/' },
		{ name: 'Sources', path: '/sources' },
		{ name: meta.label, path: meta.hub },
		{ name: row.platformName, path }
	];
	const related = sourcePagesByCategory(category)
		.filter((item) => item.slug !== copy.slug)
		.slice(0, 4);

	const factRows = [
		['Platform', row.platformName],
		[
			'Category',
			category === 'handles' ? `${meta.label} · ${handleGroupLabel(row.id)}` : meta.label
		],
		['Source id', row.id],
		['Cost', paidLabel(row.paid)],
		['Length', limitsLabel(row)],
		['Allowed characters', CHARS[row.chars ?? 'ldh'] ?? CHARS.ldh],
		['Checked provider', row.checked ? 'Yes' : 'No'],
		['Browser reach', reachLabel(row.cors)],
		['Check method', requestLabel(row)],
		['Last reviewed', CONTENT_UPDATED]
	];

	const relatedHtml = related.length
		? `<section class="content-section"><h2>Related sources</h2><ul class="link-list">${related
				.map((item) => `<li><a href="/sources/${item.slug}">${esc(item.h1)}</a></li>`)
				.join('')}</ul></section>`
		: '';
	const manual = MANUAL_CHECKS[copy.sourceId];
	const manualHtml = manual
		? `<section class="content-section"><h2>How to verify manually</h2><p>${esc(manual)}</p></section>`
		: '';

	const guideLink =
		category === 'packages'
			? {
					href: '/guides/package-name-availability-for-developers',
					label: 'Package name availability for developers'
				}
			: category === 'domains'
				? {
						href: '/guides/domain-availability-vs-registrability',
						label: 'Domain availability vs registrability'
					}
				: category === 'web3'
					? {
							href: '/guides/how-to-check-domain-availability',
							label: 'How to check a name before you commit'
						}
					: {
							href: '/guides/why-a-username-looks-free-but-is-taken',
							label: 'Is a username available if the profile returns 404?'
						};

	const body = `
	<section class="content-section">
		<h2>How Namecada checks ${esc(row.platformName)}</h2>
		<p>${esc(copy.method)}</p>
		<table class="data-table">
			<thead><tr><th>Verdict</th><th>What it means here</th></tr></thead>
			<tbody>
				<tr><td><strong>Available</strong></td><td>The source gave its free / no-record answer. Treat it as a lead, not a reservation.</td></tr>
				<tr><td><strong>Taken</strong></td><td>The source answered that the name exists or cannot be claimed. It does not say the account is active or the name is for sale.</td></tr>
				<tr><td><strong>Unknown</strong></td><td>The response was ambiguous, blocked, rate-limited or unreachable. Never cached; retry later.</td></tr>
				<tr><td><strong>Invalid</strong></td><td>The label cannot exist on this source under its length/character rules. Namecada rejects it and does not check a different spelling.</td></tr>
			</tbody>
		</table>
	</section>

	<section class="content-section">
		<h2>Rules and limits</h2>
		<p>${esc(copy.rules)}</p>
		<div class="fact-grid">
			${factRows
				.map(
					([label, value]) =>
						`<div class="fact"><span class="fact-label">${esc(label)}</span><span class="fact-value">${esc(value)}</span></div>`
				)
				.join('')}
		</div>
	</section>

	<section class="content-section">
		<h2>Before you claim or register it</h2>
		<p>${esc(copy.caveats)}</p>
		<p>Namecada reports source state, not legal or brand clearance. See <a href="${guideLink.href}">${esc(guideLink.label)}</a> and the <a href="${meta.hub}">${esc(meta.label.toLowerCase())} checker</a>.</p>
	</section>

	${manualHtml}
	${relatedHtml}

	<section class="content-section">
		<h2>Check another name</h2>
		<p>Use the <a href="/">name availability checker</a> to check domains, usernames, package names and Web3 names together, or browse the <a href="/sources">full source catalogue</a> (${cat.total} listed sources, ${cat.checked} checked providers).</p>
	</section>`;

	return {
		path,
		title,
		description,
		h1: esc(copy.h1),
		intro: `<p class="lead">${esc(copy.summary)}</p>`,
		checker: category,
		breadcrumbs: crumbs,
		body,
		schema: graph(
			organization(),
			website(),
			breadcrumbs(crumbs, path),
			webPage({ path, title, description, updated: CONTENT_UPDATED, breadcrumb: true })
		)
	};
}
