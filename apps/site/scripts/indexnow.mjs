#!/usr/bin/env node
// Submit changed URLs to IndexNow after the new deployment is actually live.
// Usage:
//   node scripts/indexnow.mjs                    # submit URLs from build/sitemap.xml
//   node scripts/indexnow.mjs https://namecada.com/...
//   node scripts/indexnow.mjs --dry-run

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const siteDir = path.resolve(here, '..');
const root = path.resolve(siteDir, '../..');
const keyFile = fs
	.readdirSync(path.join(siteDir, 'static'))
	.find((name) => /^[0-9a-f]{32}\.txt$/.test(name));
if (!keyFile) {
	console.error('No 32-hex IndexNow key file in apps/site/static/');
	process.exit(1);
}
const key = keyFile.replace(/\.txt$/, '');
const host = 'namecada.com';
const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
let urls = args.filter((arg) => !arg.startsWith('--'));

if (urls.length === 0) {
	const sitemapPath = path.join(siteDir, 'build', 'sitemap.xml');
	if (!fs.existsSync(sitemapPath)) {
		console.error('build/sitemap.xml not found; pass URLs or build the site first');
		process.exit(1);
	}
	urls = [...fs.readFileSync(sitemapPath, 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map(
		(match) => match[1]
	);
}
if (urls.length === 0) {
	console.error('No URLs to submit');
	process.exit(1);
}
const payload = {
	host,
	key,
	keyLocation: `https://${host}/${keyFile}`,
	urlList: urls.slice(0, 10000)
};
if (dryRun) {
	console.log(JSON.stringify(payload, null, 2));
	process.exit(0);
}
const response = await fetch('https://api.indexnow.org/indexnow', {
	method: 'POST',
	headers: { 'Content-Type': 'application/json; charset=utf-8' },
	body: JSON.stringify(payload)
});
console.log(
	`IndexNow ${response.status} ${response.statusText} for ${payload.urlList.length} URL(s)`
);
if (!response.ok) process.exit(1);
