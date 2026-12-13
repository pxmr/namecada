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

const checked = inventory.checked.length;
const readable = new Set(cors.filter((row) => row.verdict === 'readable').map((row) => row.id));
const byId = new Map(manifest.sources.map((source) => [source.id, source]));

const checks = [];
const seen = new Set();

// RDAP domains first: they are the product's core, and the audit says their
// registries send CORS headers.
for (const row of table.rdap ?? []) {
	if (!readable.has(row.id) || !byId.has(row.id)) continue;
	checks.push({
		spec: {
			request: `${row.base}domain/%s.${row.tld}`,
			available: [404],
			taken: [200],
			accept: 'application/json'
		},
		source: byId.get(row.id)
	});
}

for (const spec of table.specs) {
	if (!readable.has(spec.id) || seen.has(spec.id)) continue;
	const source = byId.get(spec.id);
	if (!source) continue;
	seen.add(spec.id);
	checks.push({ spec, source });
}

export function mount() {
	const form = document.querySelector('#web-check');
	if (!form) return;
	const input = document.querySelector('#web-name');
	const button = form?.querySelector('button');
	const scope = document.querySelector('#web-scope');
	const report = document.querySelector('#web-report');
	const summary = document.querySelector('#web-summary');
	const results = document.querySelector('#web-results');
	const note = document.querySelector('#web-note');

	let running = false;

	scope.replaceChildren(
		`This page checks ${checks.length} of the ${checked} sources; the other ${checked - checks.length} need the `,
		Object.assign(document.createElement('a'), { href: '/download/', textContent: 'app' }),
		'.'
	);

	form.addEventListener('submit', (event) => {
		event.preventDefault();
		const label = input.value.trim();
		if (!label || running) return;
		void scan(label);
	});

	async function scan(label) {
		running = true;
		button.disabled = true;
		button.textContent = 'Checking…';
		report.hidden = false;
		report.setAttribute('aria-busy', 'true');
		results.replaceChildren();
		note.textContent = '';

		const counts = { available: 0, taken: 0, unknown: 0, invalid: 0 };
		const queue = [...checks];
		let done = 0;

		const progress = () => {
			summary.textContent =
				`${done} of ${checks.length} · ` +
				`${counts.available} available · ${counts.taken} taken · ` +
				`${counts.unknown} unknown · ${counts.invalid} invalid`;
		};
		progress();

		const worker = async () => {
			for (;;) {
				const check = queue.shift();
				if (!check) return;
				const result = await checkOne(check, label);
				counts[result.status] += 1;
				done += 1;
				addRow(check, result);
				progress();
			}
		};

		await Promise.all(Array.from({ length: CONCURRENCY }, worker));

		summary.textContent =
			`${counts.available} available · ${counts.taken} taken · ` +
			`${counts.unknown} unknown · ${counts.invalid} invalid`;

		// The report resolves as it goes; settle it alphabetically at the end.
		for (const row of [...results.children].sort((a, b) =>
			a.dataset.name.localeCompare(b.dataset.name)
		)) {
			results.append(row);
		}

		note.textContent =
			`${checks.length} of ${checked} sources checked here; ` +
			`the other ${checked - checks.length} need the app.`;
		report.setAttribute('aria-busy', 'false');
		button.disabled = false;
		button.textContent = 'Check';
		running = false;
	}

	async function checkOne({ spec, source }, label) {
		const name = normalize(source, label);
		if (!name) {
			return {
				status: 'invalid',
				detail: 'not valid here',
				url: source.urlTemplate.replace('%s', label)
			};
		}

		const url = spec.request.replace('%s', name);
		const controller = new AbortController();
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
		}
	}

	function normalize(source, label) {
		const value = source.caseSensitive ? label : label.toLowerCase();
		if (!value) return null;
		if (source.minLength > 0 && value.length < source.minLength) return null;
		if (source.maxLength > 0 && value.length > source.maxLength) return null;
		return (CHARS[source.chars] ?? CHARS.ldh).test(value) ? value : null;
	}

	function addRow({ source }, result) {
		const row = document.createElement('tr');
		row.className = `status-${result.status}`;
		row.dataset.name = source.platformName.toLowerCase();

		const name = document.createElement('td');
		const link = document.createElement('a');
		link.href = result.url;
		link.target = '_blank';
		link.rel = 'noreferrer noopener';
		link.textContent = source.platformName;
		name.append(link);

		const status = document.createElement('td');
		status.textContent = result.status;

		const detail = document.createElement('td');
		detail.textContent = result.detail;

		row.append(name, status, detail);
		results.append(row);
	}
}
