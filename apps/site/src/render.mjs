// Route table and document generation shared by the dev server and the build.
// The build writes one page per source after Vite has emitted the stylesheet.

import { SITE, load } from './data.mjs';
import { body, documentFor, head } from './layout.mjs';
import { download, home, how, notFound, privacy, source, sources } from './pages.mjs';

export const STATIC_PATHS = ['/', '/sources/', '/download/', '/how/', '/privacy/', '/404.html'];

const STATIC = {
	home,
	sources,
	download,
	how,
	privacy
};

// pageFor maps a URL to a rendered page, or null when nothing matches.
export function pageFor(pathname) {
	const data = load();
	const name = pathname.replace(/\/index\.html$/, '/');

	if (name === '/' || name === '/index.html') return home(data);
	if (name === '/sources/' || name === '/sources') return sources(data);
	if (name === '/download/' || name === '/download') return download(data);
	if (name === '/how/' || name === '/how') return how(data);
	if (name === '/privacy/' || name === '/privacy') return privacy(data);
	if (name.endsWith('404.html')) return notFound(data);

	const match = name.match(/^\/sources\/([^/]+)\/?$/);
	if (match) return source(data, decodeURIComponent(match[1]));
	return null;
}

// pageForFile maps a Vite HTML entry relative to the site root
// (`index.html`, `sources/index.html`, `404.html`) to a page, so the build
// renders each entry once.
export function pageForFile(entry) {
	const file = String(entry)
		.replaceAll('\\', '/')
		.replace(/^\.?\//, '');
	if (file.endsWith('404.html')) return notFound(load());

	const parts = file.split('/').filter(Boolean);
	const key = parts.length > 1 ? parts.at(-2) : 'home';
	const build = STATIC[key];
	return build ? build(load()) : null;
}

export function pageDocument(page, css) {
	return documentFor(page, css);
}

export function pageHead(page) {
	return head(page);
}

export function pageBody(page) {
	return body(page);
}

export function sitemap() {
	const data = load();
	const urls = [
		...STATIC_PATHS.filter((path) => path !== '/404.html'),
		...data.rows.map((row) => `/sources/${encodeURIComponent(row.id)}/`)
	];
	const entries = urls.map((path) => `\t<url><loc>${SITE.url}${path}</loc></url>`).join('\n');
	return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries}
</urlset>
`;
}

export function robots() {
	return `User-agent: *
Allow: /

Sitemap: ${SITE.url}/sitemap.xml
`;
}

export function sourcePages() {
	const data = load();
	return data.rows.map((row) => ({
		path: `/sources/${encodeURIComponent(row.id)}/`,
		page: source(data, row.id)
	}));
}
