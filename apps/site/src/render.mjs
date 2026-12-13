// Route table shared by the dev server and the build. Each Vite HTML entry is
// rendered once from the source inventory.

import { SITE, load } from './data.mjs';
import { body, head } from './layout.mjs';
import {
	about,
	download,
	extension,
	home,
	legal,
	linux,
	macos,
	android,
	notFound,
	privacy,
	web,
	windows
} from './pages.mjs';

export const STATIC_PATHS = [
	'/',
	'/download/',
	'/android/',
	'/linux/',
	'/macos/',
	'/windows/',
	'/extension/',
	'/web/',
	'/about/',
	'/privacy/',
	'/legal/',
	'/404.html'
];

const STATIC = {
	home,
	download,
	android,
	linux,
	macos,
	windows,
	extension,
	web,
	about,
	privacy,
	legal
};

// pageForFile maps a Vite HTML entry relative to the site root (`index.html`,
// `download/index.html`, `404.html`) to a page.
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

export function pageHead(page) {
	return head(page);
}

export function pageBody(page) {
	return body(page);
}

export function sitemap() {
	const entries = STATIC_PATHS.filter((path) => path !== '/404.html')
		.map((path) => `\t<url><loc>${SITE.url}${path}</loc></url>`)
		.join('\n');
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
