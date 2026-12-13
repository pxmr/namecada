import path from 'node:path';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

import { defineConfig, type Plugin } from 'vite';

// @ts-expect-error -- the generator is plain ESM without type declarations.
import {
	pageBody,
	pageDocument,
	pageFor,
	pageForFile,
	pageHead,
	robots,
	sitemap,
	sourcePages
} from './src/render.mjs';

const PAGES = [
	'index.html',
	'sources/index.html',
	'download/index.html',
	'how/index.html',
	'privacy/index.html',
	'404.html'
];

const DEV_STYLES = '<link rel="stylesheet" href="/style.css" />';

// The site is generated from the source inventory: Vite supplies the
// stylesheet and the build, the plugin supplies every page.
function site(): Plugin {
	return {
		name: 'namecada-site',

		transformIndexHtml: {
			order: 'pre',
			handler(html, ctx) {
				const entry = path.relative(import.meta.dirname, ctx.filename);
				// @ts-expect-error -- see above.
				const page = pageForFile(entry);
				if (!page) return html;
				return (
					html
						// @ts-expect-error -- see above.
						.replace('<!--head-->', pageHead(page))
						// @ts-expect-error -- see above.
						.replace('<!--content-->', pageBody(page))
				);
			}
		},

		configureServer(server) {
			server.middlewares.use((req, res, next) => {
				if (!req.url) return next();
				const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);

				if (pathname === '/sitemap.xml' || pathname === '/robots.txt') {
					const xml = pathname.endsWith('.xml');
					res.setHeader('Content-Type', xml ? 'application/xml' : 'text/plain');
					// @ts-expect-error -- see above.
					res.end(xml ? sitemap() : robots());
					return;
				}

				// One page per source is written after the build; in dev it is
				// rendered on request. The fixed pages go through Vite.
				if (!/^\/sources\/[^/]+\/?$/.test(pathname)) return next();
				// @ts-expect-error -- see above.
				const page = pageFor(pathname);
				if (!page) return next();

				res.setHeader('Content-Type', 'text/html; charset=utf-8');
				// @ts-expect-error -- see above.
				res.end(pageDocument(page, DEV_STYLES));
			});
		},

		closeBundle() {
			const dist = path.resolve(import.meta.dirname, 'dist');
			const shell = readFileSync(path.join(dist, 'index.html'), 'utf8');
			const css = shell.match(/<link[^>]*rel="stylesheet"[^>]*>/)?.[0] ?? DEV_STYLES;

			// @ts-expect-error -- see above.
			for (const { path: route, page } of sourcePages()) {
				if (!page) continue;
				const file = path.join(dist, route, 'index.html');
				mkdirSync(path.dirname(file), { recursive: true });
				writeFileSync(file, pageDocument(page, css));
			}

			// @ts-expect-error -- see above.
			writeFileSync(path.join(dist, 'sitemap.xml'), sitemap());
			// @ts-expect-error -- see above.
			writeFileSync(path.join(dist, 'robots.txt'), robots());
		}
	};
}

export default defineConfig({
	base: '/',
	appType: 'mpa',
	plugins: [site()],
	build: {
		rollupOptions: {
			input: PAGES.map((file) => path.resolve(import.meta.dirname, file))
		}
	},
	server: { port: 5222, strictPort: true },
	preview: { port: 5222, strictPort: true }
});
