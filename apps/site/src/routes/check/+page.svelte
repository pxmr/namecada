<script lang="ts">
	import { untrack } from 'svelte';
	import { browser } from '$app/env';
	import { page } from '$app/state';
	import PageHead from '#lib/PageHead.svelte';
	import {
		APP_ONLY_SOURCES,
		CHECKED_TOTAL,
		POPULAR_IDS,
		POPULAR_TOTAL,
		SOURCES,
		WEB_TOTAL,
		scan
	} from '#lib/checker';
	import { CATEGORIES } from '#lib/categories';
	import { HANDLE_GROUPS, handleGroupOf } from '#lib/handle-groups';
	import { APP_URL } from '#lib/constants';
	import StatusIcon from '#lib/StatusIcon.svelte';
	import type { ScanRow, Verdict } from '#lib/checker';
	import { popularityScore } from '#lib/popularity';
	import type { CategoryId } from '#lib/types';

	type DisplayStatus = 'idle' | 'checking' | Verdict | 'needs-app';

	interface ResultRow {
		id: string;
		platformName: string;
		category: CategoryId;
		status: DisplayStatus;
		detail: string;
		url: string;
		name: string;
	}

	type SortableRow = { id: string; platformName: string };

	const STATUS_LABEL: Record<DisplayStatus, string> = {
		idle: 'Not checked',
		checking: 'Checking…',
		available: 'Available',
		taken: 'Taken',
		unknown: 'Unknown',
		invalid: 'Invalid',
		'needs-app': 'Needs app'
	};

	function baseRows(): ResultRow[] {
		const browser = SOURCES.map((source) => ({
			...source,
			status: 'idle' as const,
			detail: '',
			url: '',
			name: ''
		}));
		const appOnly = APP_ONLY_SOURCES.map((source) => ({
			...source,
			status: 'needs-app' as const,
			detail: source.reason,
			url: '',
			name: ''
		}));
		return [...browser, ...appOnly];
	}
	const STATUS_OPTIONS: [string, string][] = [
		['all', 'All'],
		['available', 'Available'],
		['taken', 'Taken'],
		['unknown', 'Unknown'],
		['invalid', 'Invalid'],
		['needs-app', 'Needs app']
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
	let category = $state('popular');
	let handleGroup = $state('all');
	const promptScope = $derived(
		category === 'popular'
			? 'popular sources'
			: category === 'all'
				? 'all sources'
				: category === 'handles'
					? handleGroup === 'all'
						? 'all usernames'
						: `${HANDLE_GROUPS.find((item) => item.id === handleGroup)?.label.toLowerCase() ?? ''} usernames`
					: (CATEGORIES.find((item) => item.id === category)?.label.toLowerCase() ?? 'all sources')
	);
	$effect(() => {
		if (!browser) return;
		const fromUrl = page.url.searchParams.get('category');
		const valid = CATEGORIES.some((item) => item.id === fromUrl);
		const nextCategory = fromUrl && valid ? fromUrl : 'popular';
		category = nextCategory;
		const fromGroup = page.url.searchParams.get('group');
		const validGroup =
			fromGroup === 'all' || HANDLE_GROUPS.some((item) => item.id === fromGroup);
		handleGroup = nextCategory === 'handles' && fromGroup && validGroup ? fromGroup : 'all';
	});

	let status = $state('all');
	let sort = $state('popularity');
	const cache = new Map<string, Map<string, ScanRow>>();

	function matchesSource(row: { id: string; category: CategoryId }): boolean {
		if (category === 'all') return true;
		if (category === 'popular') return POPULAR_IDS.has(row.id);
		if (row.category !== category) return false;
		if (category === 'handles' && handleGroup !== 'all') {
			return handleGroupOf(row.id) === handleGroup;
		}
		return true;
	}

	// Fold a display name to the letters that decide its alphabetical position:
	// case, punctuation and digits are ignored, so ".com" sorts as "com" and
	// "9GAG" as "gag". The raw name is the tie-breaker.
	function sortKey(name: string): string {
		return name.toLowerCase().replace(/[^\p{L}]/gu, '');
	}

	function byName(a: SortableRow, b: SortableRow): number {
		return (
			sortKey(a.platformName).localeCompare(sortKey(b.platformName)) ||
			a.platformName.localeCompare(b.platformName)
		);
	}

	function byPopularity(a: SortableRow, b: SortableRow): number {
		return popularityScore(b.id) - popularityScore(a.id) || byName(a, b);
	}

	const scopedRows = $derived(rows.filter((row) => matchesSource(row)));
	const scopedBrowserRows = $derived(
		scopedRows.filter((row) => row.status !== 'needs-app')
	);
	const scopedBrowserDone = $derived(
		scopedBrowserRows.filter(
			(row) => row.status !== 'idle' && row.status !== 'checking'
		).length
	);
	const scopedNeedsApp = $derived(scopedRows.length - scopedBrowserRows.length);
	const scopeRunning = $derived(scopedBrowserDone < scopedBrowserRows.length);

	function handleGroupHref(group: string): string {
		const params = new URLSearchParams();
		if (query) params.set('q', query);
		params.set('category', 'handles');
		if (group !== 'all') params.set('group', group);
		return `/check?${params.toString()}`;
	}

	function handleGroupCount(group: string): number {
		return rows.filter(
			(row) =>
				row.category === 'handles' &&
				(group === 'all' || handleGroupOf(row.id) === group)
		).length;
	}

	function statusCount(value: string): number {
		if (value === 'all') return scopedRows.length;
		return scopedRows.filter((row) => row.status === value).length;
	}

	const visible = $derived.by(() => {
		const list = scopedRows.filter((row) => status === 'all' || row.status === status);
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
			idle: 4,
			'needs-app': 5
		};
		return list.sort((a, b) => rank[a.status] - rank[b.status] || byName(a, b));
	});

	let queryGeneration = 0;
	let lastQuery = '';
	let requested = new Set<string>();
	let controller: AbortController | null = null;

	$effect(() => {
		if (!browser) return;

		const name = query;
		if (name !== lastQuery) {
			lastQuery = name;
			queryGeneration += 1;
			controller?.abort();
			controller = name ? new AbortController() : null;
			requested = new Set();

			if (!name) {
				rows = baseRows();
				return;
			}

			const cached = cache.get(name);
			rows = baseRows().map((row) => {
				const cachedRow = cached?.get(row.id);
				return cachedRow ? { ...row, ...cachedRow } : row;
			});
		} else if (!name) {
			return;
		}

		// Reads category/handleGroup through matchesSource so a scope change
		// starts only the missing browser checks.
		const needed = SOURCES.filter(matchesSource);
		const cached = cache.get(name);
		const missing = needed.filter(
			(source) => !requested.has(source.id) && !cached?.has(source.id)
		);
		if (missing.length === 0) return;

		const ids = new Set(missing.map((source) => source.id));
		for (const id of ids) requested.add(id);
		untrack(() => {
			rows = rows.map((row) =>
				ids.has(row.id) ? { ...row, status: 'checking' as const } : row
			);
		});
		const generation = queryGeneration;
		const ctrl = controller;

		void scan(name, {
			ids,
			signal: ctrl?.signal,
			onResult(row: ScanRow) {
				if (generation !== queryGeneration) return;
				let results = cache.get(name);
				if (!results) {
					results = new Map();
					cache.set(name, results);
				}
				results.set(row.id, row);
				untrack(() => {
					rows = rows.map((existing) =>
						existing.id === row.id ? { ...existing, ...row } : existing
					);
				});
			}
		}).catch(() => {
			if (generation !== queryGeneration) return;
			untrack(() => {
				rows = rows.map((row) =>
					ids.has(row.id) && row.status === 'checking'
						? { ...row, status: 'unknown', detail: 'request failed' }
						: row
				);
			});
		});
	});

	$effect(() => {
		return () => controller?.abort();
	});

	function detail(row: ResultRow): string {
		if (row.status === 'idle' || row.status === 'checking') return '';
		if (row.status === 'needs-app') return row.detail;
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

	{#if category === 'handles'}
		<nav class="handle-groups" aria-label="Filter usernames by group">
			<a href={handleGroupHref('all')} aria-current={handleGroup === 'all' ? 'page' : undefined}>
				All usernames <span>{handleGroupCount('all')}</span>
			</a>
			{#each HANDLE_GROUPS as group (group.id)}
				<a
					href={handleGroupHref(group.id)}
					aria-current={handleGroup === group.id ? 'page' : undefined}
				>
					{group.label} <span>{handleGroupCount(group.id)}</span>
				</a>
			{/each}
		</nav>
	{/if}

	{#if !query}
		<h1>Check a name</h1>
		<p class="empty">
			Enter a name above to check {promptScope}. Popular sources ({POPULAR_TOTAL}) are shown by default;
			choose All to see every source. Your browser checks {WEB_TOTAL} of {CHECKED_TOTAL} sources; the
			app and extension check all {CHECKED_TOTAL}.
		</p>
	{:else}
		<header class="result-head">
			<h1>Results for {query}</h1>
			<p class="result-meta">
				{#if scopeRunning}
					{scopedBrowserDone} of {scopedBrowserRows.length} browser sources checked
				{:else}
					{scopedBrowserRows.length} browser sources checked
				{/if}
				{#if scopedNeedsApp > 0}
					· {scopedNeedsApp} need the app or extension
				{/if}
			</p>
			<p class="sr-only" role="status">
				{!scopeRunning
					? `${statusCount('all')} sources shown: ${statusCount('available')} available, ${statusCount('taken')} taken, ${statusCount('unknown')} unknown.`
					: ''}
			</p>
			<ul class="status-counts" aria-label="Result totals">
				<li class="status-available">
					<StatusIcon status="available" /><strong>{statusCount('available')}</strong> available
				</li>
				<li class="status-taken">
					<StatusIcon status="taken" /><strong>{statusCount('taken')}</strong> taken
				</li>
				<li class="status-unknown">
					<StatusIcon status="unknown" /><strong>{statusCount('unknown')}</strong> unknown
				</li>
				{#if statusCount('invalid') > 0}
					<li class="status-invalid">
						<StatusIcon status="invalid" /><strong>{statusCount('invalid')}</strong> invalid
					</li>
				{/if}
			</ul>
			{#if scopeRunning}
				<progress
					max={scopedBrowserRows.length}
					value={scopedBrowserDone}
					aria-label="Check progress"
				></progress>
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
								{#if value !== 'all'}
									<StatusIcon status={value} />
								{/if}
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

		<div class="result-body" aria-busy={scopeRunning}>
			{#if visible.length > 0}
				<ul class="result-list" aria-label="Sources">
					{#each visible as row (row.id)}
						<li class="result status-{row.status}">
							<span class="result-status">
								<StatusIcon status={row.status} />
								{STATUS_LABEL[row.status]}
							</span>
							{#if row.url}
								<a
									class="result-name"
									href={row.url}
									title={row.platformName}
									target="_blank"
									rel="noreferrer noopener"
								>
									{row.platformName}
								</a>
							{:else}
								<span class="result-name" title={row.platformName}>{row.platformName}</span>
							{/if}
							<span class="result-detail" title={detail(row)}>{detail(row)}</span>
						</li>
					{/each}
				</ul>
			{:else if scopeRunning}
				<p class="empty">Checking sources…</p>
			{:else}
				<p class="empty">No sources match this filter.</p>
			{/if}
		</div>
	{/if}
</main>
