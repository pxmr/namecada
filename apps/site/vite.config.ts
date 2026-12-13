import path from 'node:path';
import { mkdirSync, writeFileSync } from 'node:fs';

import { defineConfig, type Plugin } from 'vite';

// @ts-expect-error -- the generator is plain ESM without type declarations.
import { pageBody, pageForFile, pageHead, robots, sitemap } from './src/render.mjs';
// @ts-expect-error -- see above.
import { missingLegal } from './src/legal.mjs';
// @ts-expect-error -- see above.
import { setRelease } from './src/data.mjs';
// @ts-expect-error -- see above.
import { resolveRelease } from './src/release.mjs';

const PAGES = [
	'index.html',
	'download/index.html',
	'android/index.html',
	'linux/index.html',
	'macos/index.html',
	'windows/index.html',
	'extension/index.html',
	'web/index.html',
	'about/index.html',
	'privacy/index.html',
	'legal/index.html',
	'404.html'
];

let releaseResolved = false;

// The direct APK links are baked in: the latest tag is looked up once, before
// the first page renders, and a failure leaves the release-page fallback.
async function ensureRelease() {
	if (releaseResolved) return;
	releaseResolved = true;
	// @ts-expect-error -- see above.
	setRelease(await resolveRelease());
}

// The site is generated from the source inventory: Vite supplies the
// stylesheet and the build, the plugin supplies every page.
function site(): Plugin {
	let isBuild = false;

	return {
		name: 'namecada-site',

		configResolved(config) {
			isBuild = config.command === 'build';
		},

		async buildStart() {
			await ensureRelease();
			if (!isBuild) return;

			// Placeholders build for now; they must be filled before the site is
			// deployed. See docs/todo.md and docs/legal.md.
			// @ts-expect-error -- see above.
			const missing = missingLegal();
			if (missing.length > 0) {
				console.warn(
					`[site] legal placeholders remain (${missing.join(', ')}): ` +
						'fill apps/site/src/legal.mjs before deploying'
				);
			}
		},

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
			// The HTML is rendered from these files, not imported by the page,
			// so Vite's HMR never sees a change here. A generator change needs a
			// server restart (Node caches the imported modules); a fixture change
			// only needs the next request to re-read it.
			const src = path.resolve(import.meta.dirname, 'src');
			const fixtures = path.resolve(import.meta.dirname, '../..', 'fixtures');
			for (const dir of [src, fixtures]) server.watcher.add(dir);

			const changed = async (file: string) => {
				const generator =
					file.startsWith(src) && file.endsWith('.mjs') && !file.endsWith('checker.js');
				if (generator) {
					await server.restart();
					server.ws.send({ type: 'full-reload', path: '*' });
				} else if (file.startsWith(fixtures)) {
					server.ws.send({ type: 'full-reload', path: '*' });
				}
			};
			server.watcher.on('change', (file) => void changed(file));
			server.watcher.on('add', (file) => void changed(file));
			server.watcher.on('unlink', (file) => void changed(file));

			server.middlewares.use((req, res, next) => {
				if (!req.url) return next();
				const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
				if (pathname !== '/sitemap.xml' && pathname !== '/robots.txt') return next();

				const xml = pathname.endsWith('.xml');
				res.setHeader('Content-Type', xml ? 'application/xml' : 'text/plain');
				// @ts-expect-error -- see above.
				res.end(xml ? sitemap() : robots());
			});
		},

		closeBundle() {
			const dist = path.resolve(import.meta.dirname, 'dist');
			mkdirSync(dist, { recursive: true });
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
	server: {
		port: 5222,
		strictPort: true,
		// The checker imports the generated fixtures from the repository root.
		fs: { allow: [path.resolve(import.meta.dirname, '../..')] }
	},
	preview: { port: 5222, strictPort: true }
});
