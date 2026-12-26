// The extension's only check implementation: the status table is data, so this
// is one generic fetch-and-map loop, not a copy of the Rust adapter.

import { checked, sources, total } from './data.js';
import type { DnsSpec, ExtensionSpec, RdapSpec, StatusSpec } from './data.js';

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
	if (spec.kind === 'rdap') return checkRdap(spec, name);
	return checkStatus(spec, name);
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
