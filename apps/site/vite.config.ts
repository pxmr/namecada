import path from 'node:path';

import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig, isCSSRequest, type EnvironmentModuleNode, type Plugin } from 'vite';

const repo = path.resolve(import.meta.dirname, '../..');

// Vite does not reload the browser when only a server module changes, and this
// site keeps every page template and its data on the server. Without this, an
// edit to `pages.mjs` or a `+page.server.js` reloads the SSR graph but leaves
// the open page stale. Force the reload the old MPA had.
function serverOnlyReload(): Plugin {
	return {
		name: 'site-server-only-reload',
		enforce: 'post',
		hotUpdate: {
			order: 'post',
			handler({ modules, server, timestamp }) {
				if (this.environment.name !== 'ssr') return;

				let changed = false;
				const invalidated = new Set<EnvironmentModuleNode>();
				for (const mod of modules) {
					if (mod.id == null) continue;
					// Styles have their own HMR path; a full reload would only lose state.
					if (isCSSRequest(mod.id)) continue;
					if (server.environments.client.moduleGraph.getModuleById(mod.id)) continue;
					this.environment.moduleGraph.invalidateModule(mod, invalidated, timestamp, true);
					changed = true;
				}

				if (changed) {
					server.environments.client.hot.send({ type: 'full-reload', path: '*' });
					return [];
				}
			}
		}
	};
}

// SvelteKit owns HMR for the routes and components. The page content also reads
// fixtures with `readFileSync`, which Vite cannot see; reload on those. Editors
// save in place or by rename, so watch all three events.
function fixtures(): Plugin {
	return {
		name: 'site-fixtures',
		configureServer(server) {
			const dir = path.join(repo, 'fixtures');

			const reload = (file: string) => {
				const relative = path.relative(dir, file);
				if (!relative || relative.startsWith('..') || path.isAbsolute(relative)) return;
				server.environments.client.hot.send({ type: 'full-reload', path: '*' });
			};

			server.watcher.add(dir);
			for (const event of ['add', 'change', 'unlink'] as const) {
				server.watcher.on(event, reload);
			}
		}
	};
}

export default defineConfig({
	plugins: [
		sveltekit({
			adapter: adapter({
				pages: 'build',
				assets: 'build',
				fallback: undefined,
				precompress: false,
				strict: true
			}),
			prerender: { entries: ['*', '/sitemap.xml', '/robots.txt', '/llms.txt', '/404'] },
			csp: {
				mode: 'hash',
				directives: {
					'default-src': ['self'],
					'img-src': ['self', 'data:'],
					'style-src': ['self', 'unsafe-inline'],
					'script-src': ['self', 'https://stats.unrom.com'],
					'font-src': ['self'],
					'connect-src': ['self', 'https://stats.unrom.com', 'https:'],
					'base-uri': ['none'],
					'form-action': ['self']
				}
			}
		}),
		serverOnlyReload(),
		fixtures()
	],
	server: {
		port: 5222,
		strictPort: true,
		// The checker imports the generated fixtures from the repository root.
		fs: { allow: [repo] }
	},
	preview: { port: 5222, strictPort: true }
});
