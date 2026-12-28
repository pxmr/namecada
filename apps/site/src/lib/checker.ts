// The web checker runs the sources a page is allowed to read: status-only
// providers, RDAP domains and the browser-safe subset of declarative rules.
// The CORS audit (`fixtures/cors.json`) is the filter: everything else would
// fail at the browser boundary and is left to the app.
//
// The rules are data, not code: specs from `npm run specs`, source metadata
// from `fixtures/sources.json`.

import cors from '../../../../fixtures/cors.json';
import inventory from '../../../../fixtures/inventory.json';
import presets from '../../../../fixtures/presets.json';
import manifest from '../../../../fixtures/sources.json';
import table from '../../../../fixtures/status-specs.json';
import { checkRule } from './browser-rules';
import { categoryOf } from './categories';
import type { CategoryId, CorsRow, RuleProvider, SourceFixture, StatusSpec } from './types';

interface CheckSpec {
	request: string;
	available: number[];
	taken: number[];
	accept?: string;
}

interface BaseCheck {
	source: SourceFixture;
	category: CategoryId;
}

interface StatusCheck extends BaseCheck {
	kind: 'status';
	spec: CheckSpec;
}

interface RuleCheck extends BaseCheck {
	kind: 'rule';
	rule: RuleProvider;
}

type Check = StatusCheck | RuleCheck;

interface RdapRow {
	id: string;
	base: string;
	tld: string;
}

export type Verdict = 'available' | 'taken' | 'unknown' | 'invalid';

export interface ScanRow {
	id: string;
	platformName: string;
	category: CategoryId;
	status: Verdict;
	detail: string;
	url: string;
}

export interface AppOnlySource {
	id: string;
	platformName: string;
	category: CategoryId;
	reason: string;
}

const CONCURRENCY = 8;
const TIMEOUT_MS = 10_000;
const CHARS: Record<string, RegExp> = {
	ldh: /^[a-z0-9-]+$/i,
	underscore: /^[a-z0-9_-]+$/i,
	handle: /^[a-z0-9._-]+$/i
};

const inventoryRows = inventory as unknown as { checked: string[] };
const corsRows = cors as unknown as CorsRow[];
const manifestSources = (manifest as unknown as { sources: SourceFixture[] }).sources;
const specsTable = table as unknown as {
	rdap?: RdapRow[];
	specs: StatusSpec[];
	web?: StatusSpec[];
	rules?: RuleProvider[];
};

const checked = inventoryRows.checked.length;
const readable = new Set<string>(
	corsRows.filter((row) => row.verdict === 'readable').map((row) => row.id)
);
const byId = new Map<string, SourceFixture>(manifestSources.map((source) => [source.id, source]));

const category = categoryOf;

const checks: Check[] = [];
const seen = new Set<string>();

// RDAP domains first: they are the product's core, and the audit says their
// registries send CORS headers.
for (const row of specsTable.rdap ?? []) {
	if (!readable.has(row.id) || !byId.has(row.id) || seen.has(row.id)) continue;
	seen.add(row.id);
	const source = byId.get(row.id);
	if (!source) continue;
	checks.push({
		kind: 'status',
		spec: {
			request: `${row.base}domain/%s.${row.tld}`,
			available: [404],
			taken: [200],
			accept: 'application/json'
		},
		source,
		category: 'domains'
	});
}

// Web specs are browser-only variants for sources whose app provider cannot
// cross the CORS boundary. A web spec replaces the core status spec of the
// same id for the page (GitHub's users API, X's oEmbed profile check).
const webById = new Map((specsTable.web ?? []).map((spec) => [spec.id, spec]));
for (const spec of [
	...(specsTable.specs ?? []).filter((spec) => !webById.has(spec.id)),
	...webById.values()
]) {
	if (!readable.has(spec.id) || seen.has(spec.id)) continue;
	const source = byId.get(spec.id);
	if (!source) continue;
	seen.add(spec.id);
	checks.push({ kind: 'status', spec, source, category: category(source) });
}

// Rule providers are browser-safe when every request they make is readable
// from the page. The CORS audit already excludes preflight and blocked rows.
for (const rule of specsTable.rules ?? []) {
	if (!readable.has(rule.id) || seen.has(rule.id)) continue;
	const source = byId.get(rule.id);
	if (!source) continue;
	seen.add(rule.id);
	checks.push({ kind: 'rule', rule, source, category: category(source) });
}

checks.sort((a, b) => a.source.platformName.localeCompare(b.source.platformName));

const categoryCount = (id: string): number =>
	id === 'all' ? checks.length : checks.filter((check) => check.category === id).length;

export const CHECKED_TOTAL = checked;
export const WEB_TOTAL = checks.length;
export const SOURCES: { id: string; platformName: string; category: CategoryId }[] = checks.map(
	({ source, category }) => ({
		id: source.id,
		platformName: source.platformName,
		category
	})
);

function appOnlyReason(cors: CorsRow | undefined): string {
	switch (cors?.verdict) {
		case 'blocked':
			return 'CORS blocked in browsers';
		case 'preflight':
			return 'browser preflight not supported';
		case 'doh':
			return 'DNS lookup needs the app';
		case 'error':
			return 'not readable from a browser';
		default:
			return 'not available in the browser';
	}
}

const checkedIds = new Set(inventoryRows.checked);
const browserIds = new Set(checks.map(({ source }) => source.id));
const corsById = new Map(corsRows.map((row) => [row.id, row]));
const presetFile = presets as unknown as {
	presets: { id: string; name: string; sources: string[] }[];
};
const popularPreset =
	presetFile.presets.find((preset) => preset.id === 'essentials') ?? presetFile.presets[0];
export const POPULAR_IDS: ReadonlySet<string> = new Set(
	(popularPreset?.sources ?? []).filter((id) => checkedIds.has(id))
);
export const POPULAR_TOTAL = POPULAR_IDS.size;

// Checked sources that the browser cannot run. Keep them visible as app-only
// rows instead of dropping them from the report.
export const APP_ONLY_SOURCES: AppOnlySource[] = manifestSources
	.filter((source) => checkedIds.has(source.id) && !browserIds.has(source.id))
	.map((source) => ({
		id: source.id,
		platformName: source.id === 'hex-user' ? 'Hex (user)' : source.platformName,
		category: category(source),
		reason: appOnlyReason(corsById.get(source.id))
	}));

export const APP_ONLY_TOTAL = APP_ONLY_SOURCES.length;
export const CATEGORIES = [
	{ id: 'all', label: 'All', count: categoryCount('all') },
	{ id: 'domains', label: 'Domains', count: categoryCount('domains') },
	{ id: 'handles', label: 'Usernames', count: categoryCount('handles') },
	{ id: 'packages', label: 'Packages', count: categoryCount('packages') },
	{ id: 'web3', label: 'Web3', count: categoryCount('web3') }
];

/**
 * Run every readable source with bounded concurrency.
 *
 * Rows arrive as they settle; the page owns the visible list and the counts.
 * Aborting the signal stops the queue and in-flight requests, and no further
 * rows are emitted.
 */
export async function scan(
	label: string,
	{
		signal,
		onResult,
		ids
	}: {
		signal?: AbortSignal;
		onResult?: (row: ScanRow, done: number) => void;
		ids?: ReadonlySet<string>;
	} = {}
): Promise<{ done: number }> {
	const queue = ids ? checks.filter((check) => ids.has(check.source.id)) : [...checks];
	let done = 0;

	const worker = async (): Promise<void> => {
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

async function checkOne(
	check: Check,
	label: string,
	outer?: AbortSignal
): Promise<Pick<ScanRow, 'status' | 'detail' | 'url'>> {
	const { source } = check;
	const name = normalize(source, label);
	if (!name) {
		return {
			status: 'invalid',
			detail: 'not valid here',
			url: source.urlTemplate.replace('%s', encodeURIComponent(label))
		};
	}

	if (check.kind === 'rule') {
		return checkRule(check.rule, name, source.urlTemplate.replace('%s', name), outer);
	}

	const spec = check.spec;
	const url = spec.request.replace('%s', name);
	const controller = new AbortController();
	const abort = () => controller.abort();
	outer?.addEventListener('abort', abort, { once: true });
	const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

	try {
		const response = await fetch(url, {
			headers: spec.accept ? { Accept: spec.accept } : {},
			redirect: 'follow',
			credentials: 'omit',
			referrerPolicy: 'no-referrer',
			cache: 'no-store',
			signal: controller.signal
		});
		const status: Verdict = spec.taken.includes(response.status)
			? 'taken'
			: spec.available.includes(response.status)
				? 'available'
				: 'unknown';
		return { status, detail: String(response.status), url };
	} catch (error) {
		return {
			status: 'unknown',
			detail:
				error instanceof Error && error.name === 'AbortError' ? 'timed out' : 'request failed',
			url
		};
	} finally {
		clearTimeout(timer);
		outer?.removeEventListener('abort', abort);
	}
}

function normalize(source: SourceFixture, label: string): string | null {
	const value = source.caseSensitive ? label : label.toLowerCase();
	if (!value) return null;
	if (source.minLength > 0 && value.length < source.minLength) return null;
	if (source.maxLength > 0 && value.length > source.maxLength) return null;
	return (CHARS[source.chars ?? 'ldh'] ?? CHARS.ldh).test(value) ? value : null;
}
