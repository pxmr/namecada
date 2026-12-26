<script lang="ts">
	import { browser } from '$app/env';
	import { page } from '$app/state';
	import PageHead from '#lib/PageHead.svelte';
	import { CATEGORIES, CHECKED_TOTAL, SOURCES, WEB_TOTAL, scan } from '#lib/checker';
	import { APP_URL } from '#lib/constants';
	import type { ScanRow, Verdict } from '#lib/checker';
	import { popularityScore } from '#lib/popularity';
	import type { CategoryId } from '#lib/types';

	type DisplayStatus = 'idle' | 'checking' | Verdict;

	interface ResultRow {
		id: string;
		platformName: string;
		category: CategoryId;
		status: DisplayStatus;
		detail: string;
		url: string;
		name: string;
	}

	const STATUS_LABEL: Record<DisplayStatus, string> = {
		idle: 'Not checked',
		checking: 'Checking…',
		available: 'Available',
		taken: 'Taken',
		unknown: 'Unknown',
		invalid: 'Invalid'
	};

	function baseRows(): ResultRow[] {
		return SOURCES.map((source) => ({
			...source,
			status: 'idle' as const,
			detail: '',
			url: '',
			name: ''
		}));
	}
	const STATUS_OPTIONS: [string, string][] = [
		['all', 'All'],
		['available', 'Available'],
		['taken', 'Taken'],
		['unknown', 'Unknown'],
		['invalid', 'Invalid']
	];
	const SORT_OPTIONS: [string, string][] = [
		['popularity', 'Popularity'],
		['status', 'Available first'],
		['name', 'Name A–Z']
	];

	let query = $derived(browser ? (page.url.searchParams.get('q') ?? '').trim() : '');
	const appLink = $derived(
		APP_URL ? `${APP_URL}/${query ? `?q=${encodeURIComponent(query)}` : ''}` : '/download'
	);
	let rows = $state<ResultRow[]>(baseRows());
	let counts = $state<Record<Verdict, number>>({
		available: 0,
		taken: 0,
		unknown: 0,
		invalid: 0
	});
	let done = $state(0);
	let running = $state(false);
	let complete = $state(false);
	let category = $state('all');
	const promptScope = $derived(
		category === 'all'
			? 'all categories'
			: (CATEGORIES.find((item) => item.id === category)?.label.toLowerCase() ?? 'all categories')
	);
	$effect(() => {
		if (!browser) return;
		const fromUrl = page.url.searchParams.get('category');
		const valid = CATEGORIES.some((item) => item.id === fromUrl);
		category = fromUrl && valid ? fromUrl : 'all';
	});

	let status = $state('all');
	let sort = $state('popularity');
	const cache = new Map<string, { rows: ResultRow[]; counts: Record<Verdict, number> }>();

	// Fold a display name to the letters that decide its alphabetical position:
	// case, punctuation and digits are ignored, so ".com" sorts as "com" and
	// "9GAG" as "gag". The raw name is the tie-breaker.
	function sortKey(name: string): string {
		return name.toLowerCase().replace(/[^\p{L}]/gu, '');
	}

	function byName(a: ResultRow, b: ResultRow): number {
		return (
			sortKey(a.platformName).localeCompare(sortKey(b.platformName)) ||
			a.platformName.localeCompare(b.platformName)
		);
	}

	function byPopularity(a: ResultRow, b: ResultRow): number {
		return popularityScore(b.id) - popularityScore(a.id) || byName(a, b);
	}

	function statusCount(value: string): number {
		return value === 'all' ? rows.length : (counts[value as Verdict] ?? 0);
	}

	const visible = $derived.by(() => {
		const list = rows.filter(
			(row) =>
				(category === 'all' || row.category === category) &&
				(status === 'all' || row.status === status)
		);
		if (sort === 'popularity') {
			return list.sort(byPopularity);
		}
		if (sort === 'name') {
			return list.sort(byName);
		}
		const rank: Record<DisplayStatus, number> = {
			available: 0,
			taken: 1,
			unknown: 2,
			invalid: 3,
			checking: 4,
			idle: 4
		};
		return list.sort((a, b) => rank[a.status] - rank[b.status] || byName(a, b));
	});

	$effect(() => {
		if (!browser) return;

		const name = query;
		if (!name) {
			rows = baseRows();
			counts = { available: 0, taken: 0, unknown: 0, invalid: 0 };
			done = 0;
			running = false;
			complete = false;
			return;
		}

		const cached = cache.get(name);
		if (cached) {
			rows = cached.rows.map((row) => ({ ...row }));
			counts = { ...cached.counts };
			done = WEB_TOTAL;
			running = false;
			complete = true;
			return;
		}

		const controller = new AbortController();
		rows = baseRows().map((row) => ({ ...row, status: 'checking' }));
		counts = { available: 0, taken: 0, unknown: 0, invalid: 0 };
		done = 0;
		running = true;
		complete = false;

		void scan(name, {
			signal: controller.signal,
			onResult(row: ScanRow) {
				rows = rows.map((existing) =>
					existing.id === row.id ? { ...existing, ...row } : existing
				);
				counts[row.status] += 1;
				done += 1;
			}
		})
			.then(() => {
				if (controller.signal.aborted) return;
				running = false;
				complete = true;
				cache.set(name, {
					rows: rows.map((row) => ({ ...row })),
					counts: { ...counts }
				});
			})
			.catch(() => {
				if (controller.signal.aborted) return;
				rows = rows.map((row) =>
					row.status === 'checking' ? { ...row, status: 'unknown', detail: 'request failed' } : row
				);
				running = false;
				complete = true;
			});

		return () => controller.abort();
	});

	function detail(row: ResultRow): string {
		if (row.status === 'idle' || row.status === 'checking') return '';
		if (row.status === 'invalid') return 'not valid for this source';
		if (row.status === 'unknown') {
			return row.detail === 'timed out' ? 'timed out' : 'request failed';
		}
		if (row.status === 'available') return `${row.detail} · free`;
		if (row.status === 'taken') return `${row.detail} · registered`;
		return `HTTP ${row.detail}`;
	}
</script>

<PageHead
	title={query ? `${query} | Namecada` : 'Check a name | Namecada'}
	description={query
		? `Where ${query} is available across domains, package registries and usernames.`
		: 'Check a name across domains, package registries and usernames.'}
	path="/check"
	noindex
/>

<main id="main-content" class="check">
	<a class="app-banner" href={appLink}>
		<span>Check all {CHECKED_TOTAL} sources with the app</span>
		<span class="app-banner-cta">{APP_URL ? 'Open app' : 'Download'}</span>
	</a>

	<noscript>
		<p class="empty">Namecada checks from your browser. Enable JavaScript to see results.</p>
	</noscript>

	{#if !query}
		<h1>Check a name</h1>
		<p class="empty">Enter a name above to check {promptScope}.</p>
	{:else}
		<header class="result-head">
			<h1>Results for {query}</h1>
			<p class="result-meta">
				{#if running}
					{done} of {WEB_TOTAL} sources checked…
				{:else}
					{WEB_TOTAL} sources checked
				{/if}
			</p>
			<p class="sr-only" role="status">
				{complete
					? `${WEB_TOTAL} sources checked: ${counts.available} available, ${counts.taken} taken, ${counts.unknown} unknown.`
					: ''}
			</p>
			<ul class="status-counts" aria-label="Result totals">
				<li class="status-available"><strong>{counts.available}</strong> available</li>
				<li class="status-taken"><strong>{counts.taken}</strong> taken</li>
				<li class="status-unknown"><strong>{counts.unknown}</strong> unknown</li>
				{#if counts.invalid > 0}
					<li class="status-invalid"><strong>{counts.invalid}</strong> invalid</li>
				{/if}
			</ul>
			{#if running}
				<progress max={WEB_TOTAL} value={done} aria-label="Check progress"></progress>
			{/if}
		</header>
	{/if}

	{#if query}
		<div class="filters">
			<div class="segmented-filter" role="radiogroup" aria-labelledby="status-label">
				<span id="status-label">Status</span>
				<div class="segmented-options">
					{#each STATUS_OPTIONS as [value, label]}
						<label class="segmented-option">
							<input type="radio" name="status" {value} bind:group={status} />
							<span>
								{label}
								<span class="segmented-count">{statusCount(value)}</span>
							</span>
						</label>
					{/each}
				</div>
			</div>
			<div class="segmented-filter" role="radiogroup" aria-labelledby="sort-label">
				<span id="sort-label">Sort</span>
				<div class="segmented-options">
					{#each SORT_OPTIONS as [value, label]}
						<label class="segmented-option">
							<input type="radio" name="sort" {value} bind:group={sort} />
							<span>{label}</span>
						</label>
					{/each}
				</div>
			</div>
		</div>

		<div class="result-body" aria-busy={running}>
			{#if visible.length > 0}
				<ul class="result-list" aria-label="Sources">
					{#each visible as row (row.id)}
						<li class="result status-{row.status}">
							{#if row.url}
								<a class="result-name" href={row.url} target="_blank" rel="noreferrer noopener">
									{row.platformName}
								</a>
							{:else}
								<span class="result-name">{row.platformName}</span>
							{/if}
							<span class="result-status">{STATUS_LABEL[row.status]}</span>
							<span class="result-detail">{detail(row)}</span>
						</li>
					{/each}
				</ul>
			{:else if running}
				<p class="empty">Checking sources…</p>
			{:else}
				<p class="empty">No sources match this filter.</p>
			{/if}
		</div>
	{/if}
</main>
