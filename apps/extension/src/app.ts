// The extension's only check implementation: the status table is data, so this
// is one generic fetch-and-map loop, not a copy of the Rust adapter.

import { checked, providers, sources, total } from './data.js';
import type {
	DnsSpec,
	ExtensionSpec,
	RdapSpec,
	RuleCondition,
	RuleProvider,
	RuleRequest,
	RuleSpec,
	StatusSpec
} from './data.js';

type Status = 'available' | 'taken' | 'unknown' | 'invalid';

interface CheckResult {
	status: Status;
	detail: string;
	url: string;
}

interface DohResponse {
	Status?: number;
	Answer?: unknown[];
}

const CONCURRENCY = 8;
const TIMEOUT_MS = 10_000;
const DOH_ENDPOINT = 'https://cloudflare-dns.com/dns-query';
const RESERVED_DOMAINS = new Set(['example', 'test', 'invalid', 'localhost']);

const CHARS: Record<string, RegExp> = {
	ldh: /^[a-z0-9-]+$/i,
	underscore: /^[a-z0-9_-]+$/i,
	handle: /^[a-z0-9._-]+$/i
};

function required<T extends Element>(selector: string): T {
	const element = document.querySelector<T>(selector);
	if (!element) throw new Error(`extension: missing ${selector}`);
	return element;
}

const form = required<HTMLFormElement>('#check');
const input = required<HTMLInputElement>('#label');
const button = required<HTMLButtonElement>('#check button');
const summary = required<HTMLElement>('#summary');
const scope = required<HTMLElement>('#scope');
const body = required<HTMLTableSectionElement>('#results');

scope.textContent = `${sources.length} of ${total} sources are checkable here; the app checks ${checked}.`;

let running = false;

form.addEventListener('submit', (event) => {
	event.preventDefault();
	const label = input.value.trim();
	if (!label || running) return;
	void scan(label);
});

async function scan(label: string): Promise<void> {
	running = true;
	button.disabled = true;
	body.replaceChildren();

	const counts: Record<Status, number> = { available: 0, taken: 0, unknown: 0, invalid: 0 };
	const queue = [...sources];
	let done = 0;

	const progress = () => {
		summary.textContent =
			`${done} of ${sources.length} · ` +
			`${counts.available} available · ${counts.taken} taken · ` +
			`${counts.unknown} unknown · ${counts.invalid} invalid`;
	};
	progress();

	const worker = async (): Promise<void> => {
		for (;;) {
			const spec = queue.shift();
			if (!spec) return;
			const result = await checkOne(spec, label);
			counts[result.status] += 1;
			done += 1;
			addRow(spec, result);
			progress();
		}
	};

	await Promise.all(Array.from({ length: CONCURRENCY }, worker));

	summary.textContent =
		`Done: ${counts.available} available, ${counts.taken} taken, ` +
		`${counts.unknown} unknown, ${counts.invalid} invalid.`;
	running = false;
	button.disabled = false;
}

async function checkOne(spec: ExtensionSpec, label: string): Promise<CheckResult> {
	const source = spec.source;
	const name = source.caseSensitive ? label : label.toLowerCase();
	const chars = CHARS[source.chars] ?? CHARS.ldh;

	if (
		!name ||
		(source.minLength > 0 && name.length < source.minLength) ||
		(source.maxLength > 0 && name.length > source.maxLength) ||
		!chars.test(name)
	) {
		return { status: 'invalid', detail: 'not valid here', url: pageUrl(source, name) };
	}

	if (spec.kind === 'dns') return checkDns(spec, name);
	if (spec.kind === 'rule') return checkRule(spec, name);
	if (spec.kind === 'rdap') return checkRdap(spec, name);
	return checkStatus(spec, name);
}

interface RuleResponse {
	status: number;
	headers: Headers;
	body: string;
	url: string;
	redirected: boolean;
}

const ruleProviders = new Map(providers.map((provider) => [provider.id, provider]));

function render(template: string, label: string): string {
	return template.replaceAll('%s', label);
}

async function fetchRuleRequest(request: RuleRequest, name: string): Promise<RuleResponse> {
	const headers: Record<string, string> = { Accept: request.accept ?? 'application/json' };
	if (request.body !== undefined) headers['Content-Type'] = 'application/json';
	for (const [key, value] of Object.entries(request.headers ?? {})) {
		headers[key] = render(value, name);
	}
	const controller = new AbortController();
	const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
	try {
		const response = await fetch(render(request.url, name), {
			method: request.method,
			headers,
			body: request.body !== undefined ? render(request.body, name) : undefined,
			// The browser follows redirects even for follow:false specs; the
			// rule interpreter exposes `redirected` and the final URL instead.
			redirect: 'follow',
			credentials: 'omit',
			referrerPolicy: 'no-referrer',
			cache: 'no-store',
			signal: controller.signal
		});
		return {
			status: response.status,
			headers: response.headers,
			body: await response.text(),
			url: response.url,
			redirected: response.redirected
		};
	} finally {
		clearTimeout(timer);
	}
}

function jsonPointer(root: unknown, pointer: string): { found: boolean; value: unknown } {
	if (pointer === '') return { found: true, value: root };
	if (!pointer.startsWith('/')) return { found: false, value: undefined };
	let current = root;
	for (const raw of pointer.slice(1).split('/')) {
		const key = raw.replaceAll('~1', '/').replaceAll('~0', '~');
		if (Array.isArray(current)) {
			if (!/^\d+$/.test(key)) return { found: false, value: undefined };
			const index = Number(key);
			if (index >= current.length) return { found: false, value: undefined };
			current = current[index];
		} else if (current !== null && typeof current === 'object' && key in current) {
			current = (current as Record<string, unknown>)[key];
		} else {
			return { found: false, value: undefined };
		}
	}
	return { found: true, value: current };
}

function textMatch(text: string, op: string, expected: string): boolean {
	const lower = () => text.toLowerCase();
	const lowerExpected = () => expected.toLowerCase();
	switch (op) {
		case 'contains':
			return text.includes(expected);
		case 'notContains':
			return !text.includes(expected);
		case 'containsIgnoreCase':
			return lower().includes(lowerExpected());
		case 'equals':
			return text === expected;
		case 'equalsIgnoreCase':
			return lower() === lowerExpected();
		case 'startsWith':
			return text.startsWith(expected);
		case 'startsWithIgnoreCase':
			return lower().startsWith(lowerExpected());
		case 'endsWith':
			return text.endsWith(expected);
		case 'endsWithIgnoreCase':
			return lower().endsWith(lowerExpected());
		default:
			return false;
	}
}

function labelMatch(
	test: {
		in?: string[];
		minLength?: number;
		maxLength?: number;
		allowed?: string;
		requireLetter?: boolean;
		contains?: string;
	},
	label: string
): boolean {
	if (test.in && !test.in.includes(label)) return false;
	if (test.minLength !== undefined && label.length < test.minLength) return false;
	if (test.maxLength !== undefined && label.length > test.maxLength) return false;
	if (test.allowed !== undefined) {
		if (test.allowed === 'alnum_') {
			if (![...label].every((ch) => /[a-z0-9_]/i.test(ch))) return false;
		} else {
			return false;
		}
	}
	if (test.requireLetter && ![...label].some((ch) => /[a-z]/i.test(ch))) return false;
	if (test.contains !== undefined && !label.includes(test.contains)) return false;
	return true;
}

function urlMatch(url: string, op: string, expected: string): boolean {
	if (op === 'contains') return url.includes(expected);
	if (op === 'containsIgnoreCase') return url.toLowerCase().includes(expected.toLowerCase());
	let parsed: URL;
	try {
		parsed = new URL(url);
	} catch {
		return false;
	}
	if (op === 'pathStartsWith') return parsed.pathname.startsWith(expected);
	if (op === 'pathEquals') return parsed.pathname === expected;
	return false;
}

function normalizeSpace(text: string): string {
	return text.trim().split(/\s+/).filter(Boolean).join(' ');
}

function htmlTitle(html: string): string | null {
	const lower = html.toLowerCase();
	const start = lower.indexOf('<title');
	if (start === -1) return null;
	const openEnd = lower.indexOf('>', start);
	if (openEnd === -1) return null;
	const close = lower.indexOf('</title>', openEnd);
	if (close === -1) return null;
	return normalizeSpace(html.slice(openEnd + 1, close));
}

function attribute(tag: string, name: string): string | null {
	const lower = tag.toLowerCase();
	const key = `${name.toLowerCase()}=`;
	const start = lower.indexOf(key);
	if (start === -1) return null;
	const rest = tag.slice(start + key.length);
	const quote = rest[0];
	if (quote !== '"' && quote !== "'") return null;
	const end = rest.indexOf(quote, 1);
	if (end === -1) return null;
	return rest.slice(1, end);
}

function ogTitle(html: string): string | null {
	const lower = html.toLowerCase();
	let from = 0;
	for (;;) {
		const rel = lower.indexOf('og:title', from);
		if (rel === -1) return null;
		const index = from + rel;
		const tagStart = lower.lastIndexOf('<meta', index);
		const tagEnd = lower.indexOf('>', index);
		if (tagEnd === -1) return null;
		const value = attribute(html.slice(Math.max(0, tagStart), tagEnd), 'content');
		if (value !== null) return normalizeSpace(value);
		from = index + 'og:title'.length;
	}
}

function jsonRuleMatch(root: unknown, test: { path: string; op: string; value?: unknown }, label: string) {
	const { found, value } = jsonPointer(root, test.path);
	const expected =
		typeof test.value === 'string' ? render(test.value, label) : String(test.value ?? '');
	const isString = typeof value === 'string';
	switch (test.op) {
		case 'missing':
			return !found;
		case 'exists':
			return found;
		case 'missingOrNull':
			return !found || value === null;
		case 'isNull':
			return found && value === null;
		case 'presentNonNull':
			return found && value !== null;
		case 'isString':
			return isString;
		case 'stringEmpty':
			return isString && value === '';
		case 'stringNonEmpty':
			return isString && value.length > 0;
		case 'stringEquals':
			return isString && value === expected;
		case 'stringContains':
			return isString && value.includes(expected);
		case 'stringEndsWith':
			return isString && value.endsWith(expected);
		case 'stringStartsWith':
			return isString && value.startsWith(expected);
		case 'boolTrue':
			return value === true;
		case 'boolFalse':
			return value === false;
		case 'isArray':
			return Array.isArray(value);
		case 'arrayEmpty':
			return Array.isArray(value) && value.length === 0;
		case 'arrayNonEmpty':
			return Array.isArray(value) && value.length > 0;
		case 'isObject':
			return value !== null && typeof value === 'object' && !Array.isArray(value);
		default:
			return false;
	}
}

async function checkRule(spec: RuleSpec, name: string): Promise<CheckResult> {
	const provider = ruleProviders.get(spec.id);
	const page = pageUrl(spec.source, name);
	if (!provider) return { status: 'unknown', detail: 'missing rule', url: page };
	const responses: (RuleResponse | undefined)[] = [];

	const response = async (step: number): Promise<RuleResponse> => {
		const cached = responses[step];
		if (cached) return cached;
		const request = provider.requests[step];
		if (!request) throw new Error(`missing rule step ${step}`);
		const fetched = await fetchRuleRequest(request, name);
		responses[step] = fetched;
		return fetched;
	};

	const condition = async (value: RuleCondition): Promise<boolean> => {
		if ('all' in value) {
			for (const item of value.all) {
				if (!(await condition(item))) return false;
			}
			return true;
		}
		if ('any' in value) {
			for (const item of value.any) {
				if (await condition(item)) return true;
			}
			return false;
		}
		if ('not' in value) return !(await condition(value.not));
		if ('label' in value) return labelMatch(value.label, name);
		if ('redirect' in value) return (await response(value.redirect.step)).redirected;
		if ('url' in value) {
			const result = await response(value.url.step);
			return urlMatch(result.url, value.url.op, render(value.url.value, name));
		}
		if ('title' in value) {
			const result = await response(value.title.step);
			const title = htmlTitle(result.body);
			if (title === null) return false;
			return textMatch(title, value.title.op, render(value.title.value, name));
		}
		if ('ogTitle' in value) {
			const result = await response(value.ogTitle.step);
			const title = ogTitle(result.body);
			if (title === null) return false;
			return textMatch(title, value.ogTitle.op, render(value.ogTitle.value, name));
		}
		if ('status' in value) {
			const result = await response(value.status.step);
			if (value.status.eq !== undefined && result.status !== value.status.eq) return false;
			if (value.status.in !== undefined && !value.status.in.includes(result.status)) return false;
			return value.status.eq !== undefined || value.status.in !== undefined;
		}
		if ('body' in value) {
			const result = await response(value.body.step);
			return textMatch(result.body, value.body.op, render(value.body.value, name));
		}
		if ('json' in value) {
			const result = await response(value.json.step);
			let parsed: unknown;
			try {
				parsed = JSON.parse(result.body);
			} catch {
				return false;
			}
			return jsonRuleMatch(parsed, value.json, name);
		}
		return false;
	};

	try {
		for (const rule of provider.rules) {
			const matched = rule.when ? await condition(rule.when) : true;
			if (!matched) continue;
			const status = rule.outcome.status;
			if (!['available', 'taken', 'unknown', 'invalid'].includes(status)) {
				throw new Error(`bad rule outcome ${status}`);
			}
			return {
				status: status as Status,
				detail: rule.outcome.detail ? render(rule.outcome.detail, name) : '',
				url: rule.outcome.url ? render(rule.outcome.url, name) : page
			};
		}
		return { status: 'unknown', detail: '', url: page };
	} catch (error) {
		return {
			status: 'unknown',
			detail:
				error instanceof Error && error.name === 'AbortError' ? 'timed out' : 'request failed',
			url: page
		};
	}
}

function checkStatus(spec: StatusSpec, name: string): Promise<CheckResult> {
	const url = spec.request.replace('%s', name);
	return fetchStatus(url, spec.accept, spec.available, spec.taken, url);
}

function checkRdap(spec: RdapSpec, name: string): Promise<CheckResult> {
	const page = pageUrl(spec.source, name);
	if (RESERVED_DOMAINS.has(name)) {
		return Promise.resolve({ status: 'taken', detail: 'reserved', url: page });
	}
	const url = `${spec.base}domain/${name}.${spec.tld}`;
	return fetchStatus(url, 'application/json', [404], [200], page);
}

async function fetchStatus(
	url: string,
	accept: string | undefined,
	available: number[],
	taken: number[],
	link: string
): Promise<CheckResult> {
	const controller = new AbortController();
	const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

	try {
		const response = await fetch(url, {
			headers: accept ? { Accept: accept } : {},
			redirect: 'follow',
			credentials: 'omit',
			referrerPolicy: 'no-referrer',
			cache: 'no-store',
			signal: controller.signal
		});
		const status: Status = taken.includes(response.status)
			? 'taken'
			: available.includes(response.status)
				? 'available'
				: 'unknown';
		return { status, detail: String(response.status), url: link };
	} catch (error) {
		return {
			status: 'unknown',
			detail:
				error instanceof Error && error.name === 'AbortError' ? 'timed out' : 'request failed',
			url: link
		};
	} finally {
		clearTimeout(timer);
	}
}

async function queryDns(host: string, type: 'A' | 'AAAA'): Promise<DohResponse> {
	const url = `${DOH_ENDPOINT}?name=${encodeURIComponent(host)}&type=${type}`;
	const controller = new AbortController();
	const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
	try {
		const response = await fetch(url, {
			headers: { Accept: 'application/dns-json' },
			credentials: 'omit',
			referrerPolicy: 'no-referrer',
			cache: 'no-store',
			signal: controller.signal
		});
		if (!response.ok) throw new Error(`DoH HTTP ${response.status}`);
		const body = (await response.json()) as DohResponse;
		if (typeof body.Status !== 'number') throw new Error('DoH response missing Status');
		return body;
	} finally {
		clearTimeout(timer);
	}
}

async function checkDns(spec: DnsSpec, name: string): Promise<CheckResult> {
	const host = `${name}.${spec.host}`;
	const page = pageUrl(spec.source, name);
	try {
		const a = await queryDns(host, 'A');
		if (a.Status === 3) return { status: 'available', detail: 'NXDOMAIN', url: page };
		if (a.Status !== 0) {
			return { status: 'unknown', detail: `DoH status ${a.Status}`, url: page };
		}
		if (Array.isArray(a.Answer) && a.Answer.length > 0) {
			return { status: 'taken', detail: 'A', url: page };
		}

		const aaaa = await queryDns(host, 'AAAA');
		if (aaaa.Status === 3) return { status: 'available', detail: 'NXDOMAIN', url: page };
		if (aaaa.Status !== 0) {
			return { status: 'unknown', detail: `DoH status ${aaaa.Status}`, url: page };
		}
		if (Array.isArray(aaaa.Answer) && aaaa.Answer.length > 0) {
			return { status: 'taken', detail: 'AAAA', url: page };
		}
		return { status: 'available', detail: 'NODATA', url: page };
	} catch (error) {
		return {
			status: 'unknown',
			detail:
				error instanceof Error && error.name === 'AbortError' ? 'timed out' : 'request failed',
			url: page
		};
	}
}

function pageUrl(source: ExtensionSpec['source'], name: string): string {
	return source.urlTemplate.replace('%s', name);
}

function addRow(spec: ExtensionSpec, result: CheckResult): void {
	const row = document.createElement('tr');
	row.className = result.status;

	const source = document.createElement('td');
	const link = document.createElement('a');
	link.href = result.url;
	link.target = '_blank';
	link.rel = 'noreferrer noopener';
	link.textContent = spec.source.platformName;
	source.append(link);

	const status = document.createElement('td');
	status.textContent = result.status;

	const detail = document.createElement('td');
	detail.textContent = result.detail;

	row.append(source, status, detail);
	body.append(row);
}
