// The browser subset of the declarative provider rules. CORS is the filter:
// only readable rule providers reach this interpreter, and no request may
// rely on a custom User-Agent, cookies or a preflight.
//
// The semantics mirror packages/core/src/adapters/rules.rs and the extension's
// executor: first matching rule wins, and the default outcome is unknown.

import type { RuleCondition, RuleProvider, RuleRequest } from './types';

const TIMEOUT_MS = 10_000;
const STATUSES = new Set(['available', 'taken', 'unknown', 'invalid']);

export type RuleStatus = 'available' | 'taken' | 'unknown' | 'invalid';

export interface RuleResult {
	status: RuleStatus;
	detail: string;
	url: string;
}

interface RuleResponse {
	status: number;
	body: string;
	url: string;
	redirected: boolean;
}

function render(template: string, label: string): string {
	return template.replaceAll('%s', label);
}

async function fetchRuleRequest(
	request: RuleRequest,
	name: string,
	outer?: AbortSignal
): Promise<RuleResponse> {
	const headers: Record<string, string> = { Accept: request.accept ?? 'application/json' };
	if (request.body !== undefined) headers['Content-Type'] = 'application/json';
	for (const [key, value] of Object.entries(request.headers ?? {})) {
		headers[key] = render(value, name);
	}

	const controller = new AbortController();
	const abort = () => controller.abort();
	outer?.addEventListener('abort', abort, { once: true });
	const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
	try {
		const response = await fetch(render(request.url, name), {
			method: request.method,
			headers,
			body: request.body !== undefined ? render(request.body, name) : undefined,
			// The browser follows redirects even for follow:false specs; the
			// interpreter exposes `redirected` and the final URL instead.
			redirect: 'follow',
			credentials: 'omit',
			referrerPolicy: 'no-referrer',
			cache: 'no-store',
			signal: controller.signal
		});
		return {
			status: response.status,
			body: await response.text(),
			url: response.url,
			redirected: response.redirected
		};
	} finally {
		clearTimeout(timer);
		outer?.removeEventListener('abort', abort);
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
	test: NonNullable<Extract<RuleCondition, { label: unknown }>['label']>,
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

function jsonRuleMatch(
	root: unknown,
	test: { path: string; op: string; value?: unknown },
	label: string
): boolean {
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

export async function checkRule(
	provider: RuleProvider,
	name: string,
	pageUrl: string,
	outer?: AbortSignal
): Promise<RuleResult> {
	const responses: (RuleResponse | undefined)[] = [];

	const response = async (step: number): Promise<RuleResponse> => {
		const cached = responses[step];
		if (cached) return cached;
		const request = provider.requests[step];
		if (!request) throw new Error(`missing rule step ${step}`);
		const fetched = await fetchRuleRequest(request, name, outer);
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
			if (!STATUSES.has(status)) {
				throw new Error(`bad rule outcome ${status}`);
			}
			return {
				status: status as RuleStatus,
				detail: rule.outcome.detail ? render(rule.outcome.detail, name) : '',
				url: rule.outcome.url ? render(rule.outcome.url, name) : pageUrl
			};
		}
		return { status: 'unknown', detail: '', url: pageUrl };
	} catch (error) {
		return {
			status: 'unknown',
			detail:
				error instanceof Error && error.name === 'AbortError' ? 'timed out' : 'request failed',
			url: pageUrl
		};
	}
}
