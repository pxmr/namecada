// The extension's only check implementation: the status table is data, so this
// is one generic fetch-and-map loop, not a copy of the Rust adapter.

import { checked, sources, total } from './data.js';
import type { ExtensionSpec } from './data.js';

type Status = 'available' | 'taken' | 'unknown' | 'invalid';

interface CheckResult {
	status: Status;
	detail: string;
	url: string;
}

const CONCURRENCY = 8;
const TIMEOUT_MS = 10_000;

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

	const url = spec.request.replace('%s', name);
	const controller = new AbortController();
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
		const status: Status = spec.taken.includes(response.status)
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
