// Route table shared by the prerender loads and the sitemap.

import { SITE } from './constants.mjs';
import { load } from './data.mjs';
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

export function pageFor(pathname) {
	const data = load();
	const name = pathname.replace(/\/index\.html$/, '/');

	if (name === '/' || name === '/index.html') return home(data);
	if (name === '/download/' || name === '/download') return download(data);
	if (name === '/android/' || name === '/android') return android(data);
	if (name === '/linux/' || name === '/linux') return linux(data);
	if (name === '/macos/' || name === '/macos') return macos(data);
	if (name === '/windows/' || name === '/windows') return windows(data);
	if (name === '/extension/' || name === '/extension') return extension(data);
	if (name === '/web/' || name === '/web') return web(data);
	if (name === '/about/' || name === '/about') return about(data);
	if (name === '/privacy/' || name === '/privacy') return privacy(data);
	if (name === '/legal/' || name === '/legal') return legal(data);
	if (name.endsWith('404.html')) return notFound(data);
	return null;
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
