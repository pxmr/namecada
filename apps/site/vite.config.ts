import path from 'node:path';

import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig, type Plugin } from 'vite';

const repo = path.resolve(import.meta.dirname, '../..');

// SvelteKit owns HMR for the routes and components. The page content also reads
// fixtures with `readFileSync`, which SvelteKit cannot see; reload on those.
function fixtures(): Plugin {
	return {
		name: 'site-fixtures',
		configureServer(server) {
			const dir = path.join(repo, 'fixtures');
			server.watcher.add(dir);
			server.watcher.on('change', (file) => {
				if (file.startsWith(dir)) server.ws.send({ type: 'full-reload', path: '*' });
			});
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
			prerender: { entries: ['*', '/sitemap.xml', '/robots.txt', '/404/'] }
		}),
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
