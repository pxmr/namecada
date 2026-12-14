// The web checker runs the status-only sources a page is allowed to read. The
// CORS audit (`fixtures/cors.json`) is the filter: everything else would fail
// at the browser boundary and is left to the app.
//
// The rules are data, not code: status specs from `npm run specs`, source
// metadata from `fixtures/sources.json`.

import cors from '../../../../fixtures/cors.json';
import inventory from '../../../../fixtures/inventory.json';
import manifest from '../../../../fixtures/sources.json';
import table from '../../../../fixtures/status-specs.json';

const CONCURRENCY = 8;
const TIMEOUT_MS = 10_000;
const CHARS = {
	ldh: /^[a-z0-9-]+$/i,
	underscore: /^[a-z0-9_-]+$/i,
	handle: /^[a-z0-9._-]+$/i
};

// The small package group keeps the results page useful without inventing a
// taxonomy for every provider: domains, package names, everything else.
const PACKAGES = new Set([
	'npm',
	'pypi',
	'crates',
	'nuget',
	'hex',
	'hex-user',
	'pub',
	'homebrew',
	'cpan',
	'firefox',
	'jsr',
	'openvsx',
	'racket-packages',
	'visual-studio-marketplace',
	'pypi-orgs',
	'homebrew-cask',
	'jenkins-plugins',
	'modrinth',
	'quay-org',
	'scoop',
	'zenodo-communities',
	'alire',
	'macports'
]);

// Blockchain naming systems are their own category so the TLD list stays pure
// and these don't masquerade as social handles.
const WEB3 = new Set([
	'ens',
	'sns',
	'hns',
	'namecoin',
	'lens',
	'farcaster',
	'algorand-nfd',
	'ton-dns'
]);

const checked = inventory.checked.length;
const readable = new Set(cors.filter((row) => row.verdict === 'readable').map((row) => row.id));
const byId = new Map(manifest.sources.map((source) => [source.id, source]));

function category(source) {
	if (WEB3.has(source.id)) return 'web3';
	if (source.platform === 'domains') return 'domains';
	return PACKAGES.has(source.id) ? 'packages' : 'handles';
}

const checks = [];
const seen = new Set();

// RDAP domains first: they are the product's core, and the audit says their
// registries send CORS headers.
for (const row of table.rdap ?? []) {
	if (!readable.has(row.id) || !byId.has(row.id) || seen.has(row.id)) continue;
	seen.add(row.id);
	checks.push({
		spec: {
			request: `${row.base}domain/%s.${row.tld}`,
			available: [404],
			taken: [200],
			accept: 'application/json'
		},
		source: byId.get(row.id),
		category: 'domains'
	});
}

for (const spec of table.specs) {
	if (!readable.has(spec.id) || seen.has(spec.id)) continue;
	const source = byId.get(spec.id);
	if (!source) continue;
	seen.add(spec.id);
	checks.push({ spec, source, category: category(source) });
}

checks.sort((a, b) => a.source.platformName.localeCompare(b.source.platformName));

const categoryCount = (id) =>
	id === 'all' ? checks.length : checks.filter((check) => check.category === id).length;

export const CHECKED_TOTAL = checked;
export const WEB_TOTAL = checks.length;
export const SOURCES = checks.map(({ source, category }) => ({
	id: source.id,
	platformName: source.platformName,
	category
}));
export const CATEGORIES = [
	{ id: 'all', label: 'All', count: categoryCount('all') },
	{ id: 'domains', label: 'Domains', count: categoryCount('domains') },
	{ id: 'handles', label: 'Usernames', count: categoryCount('handles') },
	{ id: 'packages', label: 'Packages', count: categoryCount('packages') },
	{ id: 'web3', label: 'Web3', count: categoryCount('web3') }
];

/**
 * @typedef {Object} ScanRow
 * @property {string} id
 * @property {string} platformName
 * @property {'domains' | 'packages' | 'handles'} category
 * @property {'available' | 'taken' | 'unknown' | 'invalid'} status
 * @property {string} detail
 * @property {string} url
 */

/**
 * Run every readable source with bounded concurrency.
 *
 * Rows arrive as they settle; the page owns the visible list and the counts.
 * Aborting the signal stops the queue and in-flight requests, and no further
 * rows are emitted.
 *
 * @param {string} label
 * @param {{ signal?: AbortSignal, onResult?: (row: ScanRow, done: number) => void }} [options]
 */
export async function scan(label, { signal, onResult } = {}) {
	const queue = [...checks];
	let done = 0;

	const worker = async () => {
		for (;;) {
			if (signal?.aborted) return;
			const check = queue.shift();
			if (!check) return;

			const result = await checkOne(check, label, signal);
			if (signal?.aborted) return;

			done += 1;
			onResult?.(
				{
					id: check.source.id,
					platformName: check.source.id === 'hex-user' ? 'Hex (user)' : check.source.platformName,
					category: check.category,
					...result
				},
				done
			);
		}
	};

	await Promise.all(Array.from({ length: CONCURRENCY }, worker));
	return { done };
}

async function checkOne({ spec, source }, label, outer) {
	const name = normalize(source, label);
	if (!name) {
		return {
			status: 'invalid',
			detail: 'not valid here',
			url: source.urlTemplate.replace('%s', encodeURIComponent(label))
		};
	}

	const url = spec.request.replace('%s', name);
	const controller = new AbortController();
	const abort = () => controller.abort();
	outer?.addEventListener('abort', abort, { once: true });
	const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

	try {
		const response = await fetch(url, {
			headers: { Accept: spec.accept },
			redirect: 'follow',
			credentials: 'omit',
			referrerPolicy: 'no-referrer',
			cache: 'no-store',
			signal: controller.signal
		});
		const status = spec.taken.includes(response.status)
			? 'taken'
			: spec.available.includes(response.status)
				? 'available'
				: 'unknown';
		return { status, detail: String(response.status), url };
	} catch (error) {
		return {
			status: 'unknown',
			detail: error.name === 'AbortError' ? 'timed out' : 'request failed',
			url
		};
	} finally {
		clearTimeout(timer);
		outer?.removeEventListener('abort', abort);
	}
}

function normalize(source, label) {
	const value = source.caseSensitive ? label : label.toLowerCase();
	if (!value) return null;
	if (source.minLength > 0 && value.length < source.minLength) return null;
	if (source.maxLength > 0 && value.length > source.maxLength) return null;
	return (CHARS[source.chars] ?? CHARS.ldh).test(value) ? value : null;
}
