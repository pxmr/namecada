// Route table shared by the prerender loads, sitemap, robots and llms.txt.

import { SITE, UPDATED, CONTENT_UPDATED } from './constants';
import { load, catalogue } from './data';
import { organization, website, breadcrumbs, collectionPage, graph } from './schema';
import {
	about,
	download,
	extension,
	legal,
	linux,
	macos,
	android,
	notFound,
	privacy,
	windows
} from './pages';
import { hubPage, HUB_IDS } from './hubs';
import { SOURCE_PAGE_SLUGS, sourcePage } from './source-pages';
import {
	ALTERNATIVE_SLUGS,
	UPDATED_ALTERNATIVE_SLUGS,
	alternativePage,
	alternativesHub
} from './alternatives';
import { GUIDE_SLUGS, guidePage, guidesHub } from './guides';
import { RESEARCH_SLUGS, researchPage, researchHub } from './research';
import { pressPage, changelogPage, mcpPage } from './info-pages';
import { llmsText } from './llms';
import type { Breadcrumb, Catalogue, CategoryId, ListLink, SitePage } from './types';

const HUB_PATHS: Record<string, CategoryId> = {
	'/domain-name-checker': 'domains',
	'/username-checker': 'handles',
	'/package-name-checker': 'packages',
	'/web3-name-checker': 'web3'
};

export const STATIC_PATHS = [
	'/',
	'/domain-name-checker',
	'/username-checker',
	'/package-name-checker',
	'/web3-name-checker',
	'/sources',
	'/alternatives',
	'/guides',
	'/research',
	'/download',
	'/android',
	'/linux',
	'/macos',
	'/windows',
	'/extension',
	'/about',
	'/privacy',
	'/legal',
	'/changelog',
	'/press',
	'/mcp'
];

export function dynamicPaths() {
	return [
		...SOURCE_PAGE_SLUGS.map((slug) => `/sources/${slug}`),
		...ALTERNATIVE_SLUGS.map((slug) => `/alternatives/${slug}`),
		...GUIDE_SLUGS.map((slug) => `/guides/${slug}`),
		...RESEARCH_SLUGS.map((slug) => `/research/${slug}`)
	];
}

export async function pageFor(pathname: string): Promise<SitePage | null> {
	const data = await load();
	const name = pathname.replace(/\/index\.html$/, '/');

	if (name === '/') return null; // the home route is its own Svelte page
	if (name in HUB_PATHS) return hubPage(HUB_PATHS[name]);
	if (name === '/sources') {
		return sourcesHub(catalogue());
	}
	if (name === '/alternatives') return alternativesHub();
	if (name === '/guides') return guidesHub();
	if (name === '/research') return researchHub();
	if (name === '/changelog') return changelogPage();
	if (name === '/press') return pressPage();
	if (name === '/mcp') return mcpPage();
	if (name === '/download') return download(data);
	if (name === '/android') return android(data);
	if (name === '/linux') return linux(data);
	if (name === '/macos') return macos(data);
	if (name === '/windows') return windows(data);
	if (name === '/extension') return extension(data);
	if (name === '/about') return about(data);
	if (name === '/privacy') return privacy();
	if (name === '/legal') return legal();
	if (name === '/404' || name.endsWith('404.html')) return notFound();
	if (name.startsWith('/sources/')) return sourcePage(name.slice('/sources/'.length));
	if (name.startsWith('/alternatives/'))
		return alternativePage(name.slice('/alternatives/'.length));
	if (name.startsWith('/guides/')) return guidePage(name.slice('/guides/'.length));
	if (name.startsWith('/research/')) return researchPage(name.slice('/research/'.length));
	return null;
}

function sourcesHub(cat: Catalogue): SitePage {
	const path = '/sources';
	const title = 'Source catalogue: every namespace Namecada checks | Namecada';
	const description = `Browse all ${cat.total} listed sources and ${cat.checked} live checks: request rules, verdicts, limits, paid flags and browser reachability.`;
	const crumbs = [
		{ name: 'Home', path: '/' },
		{ name: 'Sources', path }
	];
	const curated = new Set(SOURCE_PAGE_SLUGS);
	const groupHtml = cat.byCategory
		.map((group) => {
			const rows = cat.rows
				.filter((row) => row.category === group.id)
				.map((row) => {
					const slug = row.id.replaceAll('.', '-');
					const name = curated.has(slug)
						? `<a href="/sources/${slug}">${escHtml(row.platformName)}</a>`
						: escHtml(row.platformName);
					const limits = [
						row.minLength > 0 ? `min ${row.minLength}` : '',
						row.maxLength > 0 ? `max ${row.maxLength}` : ''
					]
						.filter(Boolean)
						.join(', ');
					return `<tr><td>${name}<span class="source-id">${escHtml(row.id)}</span></td><td>${row.checked ? 'Checked' : row.keyed ? 'Keyed' : 'Not checked'}</td><td>${row.paid ? 'Paid' : 'Free'}</td><td>${escHtml(limits || 'Not documented')}</td><td>${escHtml(reach(row.cors))}</td></tr>`;
				})
				.join('');
			return `<section class="content-section"><h2>${escHtml(group.label)} <span class="muted">(${group.total} listed, ${group.checked} checked)</span></h2><div class="table-scroll"><table class="data-table catalogue-table"><thead><tr><th>Source</th><th>Status</th><th>Cost</th><th>Length</th><th>Browser</th></tr></thead><tbody>${rows}</tbody></table></div></section>`;
		})
		.join('');
	const body = `<section class="content-section"><p class="lead">Every name namespace Namecada knows about, with the source status, cost and browser reachability. Counts are generated from the repository fixtures on ${UPDATED}.</p><ul class="points"><li><strong>${cat.total} listed namespaces</strong> across domains, usernames, packages and Web3.</li><li><strong>${cat.checked} checked providers</strong> (${cat.status} status-only specs + ${cat.rdapCount} RDAP TLD endpoints + custom/DNS).</li><li><strong>${cat.web} browser-checkable sources</strong>; the CORS audit found ${cat.corsCounts.readable ?? 0} readable, ${cat.corsCounts.blocked ?? 0} blocked, ${cat.corsCounts.preflight ?? 0} preflight, ${cat.corsCounts.doh ?? 0} DNS/DoH and ${cat.corsCounts.error ?? 0} error.</li></ul><p>Names shown as links have a curated source page with rules, method and caveats. Others are listed for transparency and can be checked by the app/API; see the <a href="/research/source-coverage-2026">source coverage report</a> for methodology.</p></section>${groupHtml}`;
	return {
		path,
		title,
		description,
		h1: 'Source catalogue',
		intro: '',
		breadcrumbs: crumbs,
		body,
		mainClass: 'content-page content-page-wide',
		schema: schemaForCollection(
			path,
			title,
			description,
			crumbs,
			cat.byCategory.map((group) => ({ path: group.hub, name: group.label }))
		),
		updated: UPDATED
	};
}

function reach(verdict: string | null): string {
	switch (verdict) {
		case 'readable':
			return 'Readable';
		case 'blocked':
			return 'App only (CORS)';
		case 'preflight':
			return 'App only (preflight)';
		case 'doh':
			return 'App / DNS';
		case 'error':
			return 'App (audit error)';
		default:
			return 'Not audited';
	}
}

function escHtml(value: unknown): string {
	return String(value)
		.replaceAll('&', '&amp;')
		.replaceAll('<', '&lt;')
		.replaceAll('>', '&gt;')
		.replaceAll('"', '&quot;')
		.replaceAll("'", '&#39;');
}

function schemaForCollection(
	path: string,
	title: string,
	description: string,
	crumbs: Breadcrumb[],
	items: ListLink[]
) {
	return graph(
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
	);
}

const UPDATED_CONTENT_PATHS = new Set([
	'/',
	'/about',
	'/press',
	'/changelog',
	'/mcp',
	'/guides',
	'/alternatives',
	'/research',
	'/domain-name-checker',
	'/username-checker',
	'/package-name-checker',
	'/web3-name-checker',
	'/research/chatgpt-name-availability-citations-2026'
]);

function lastmodFor(path: string): string {
	if (UPDATED_CONTENT_PATHS.has(path)) return CONTENT_UPDATED;
	if (path.startsWith('/guides/') || path.startsWith('/sources/')) return CONTENT_UPDATED;
	if (path.startsWith('/alternatives/')) {
		const slug = path.slice('/alternatives/'.length);
		if (UPDATED_ALTERNATIVE_SLUGS.includes(slug)) return CONTENT_UPDATED;
	}
	return UPDATED;
}

export function sitemap() {
	const paths = [...STATIC_PATHS, ...dynamicPaths()].filter((path) => path !== '/404');
	const entries = paths
		.map(
			(path) => `\t<url><loc>${SITE.url}${path}</loc><lastmod>${lastmodFor(path)}</lastmod></url>`
		)
		.join('\n');
	return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries}
</urlset>
`;
}

export function robots() {
	return `# Search engines and AI assistants are welcome on namecada.com.
User-agent: *
Allow: /

# Search and answer crawlers (keep allowed for discovery and citations)
User-agent: Googlebot
User-agent: Bingbot
User-agent: OAI-SearchBot
User-agent: ChatGPT-User
User-agent: Claude-SearchBot
User-agent: Claude-User
User-agent: PerplexityBot
User-agent: Perplexity-User
User-agent: Applebot
Allow: /

# Model/training crawlers (owner policy: allow all for now)
User-agent: GPTBot
User-agent: ClaudeBot
User-agent: Google-Extended
User-agent: Applebot-Extended
User-agent: CCBot
User-agent: meta-externalagent
User-agent: meta-webindexer
User-agent: Amazonbot
Allow: /

Sitemap: ${SITE.url}/sitemap.xml
`;
}

export function llms() {
	return llmsText();
}

export { HUB_IDS };
