<script>
	import { browser } from '$app/env';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import PageHead from '#lib/PageHead.svelte';
	import { CATEGORIES, CHECKED_TOTAL, WEB_TOTAL, scan } from '#lib/checker.js';

	const STATUS_LABEL = {
		available: 'Available',
		taken: 'Taken',
		unknown: 'Unknown',
		invalid: 'Invalid'
	};
	const STATUS_OPTIONS = [
		['all', 'All statuses'],
		['available', 'Available'],
		['taken', 'Taken'],
		['unknown', 'Unknown'],
		['invalid', 'Invalid']
	];

	let query = $derived(browser ? (page.url.searchParams.get('q') ?? '').trim() : '');
	let rows = $state([]);
	let counts = $state({ available: 0, taken: 0, unknown: 0, invalid: 0 });
	let done = $state(0);
	let running = $state(false);
	let complete = $state(false);
	let category = $state('all');
	$effect(() => {
		if (!browser) return;
		const fromUrl = page.url.searchParams.get('category');
		const valid = CATEGORIES.some((item) => item.id === fromUrl);
		category = fromUrl && valid ? fromUrl : 'all';
	});

	function setCategory(id) {
		category = id;
		const url = new URL(page.url);
		if (id === 'all') url.searchParams.delete('category');
		else url.searchParams.set('category', id);
		goto(`${url.pathname}${url.search}`, { replaceState: true, noScroll: true, keepFocus: true });
	}
	let status = $state('all');
	let sort = $state('status');
	const cache = new Map();

	// Fold a display name to the letters that decide its alphabetical position:
	// case, punctuation and digits are ignored, so ".com" sorts as "com" and
	// "9GAG" as "gag". The raw name is the tie-breaker.
	function sortKey(name) {
		return name.toLowerCase().replace(/[^\p{L}]/gu, '');
	}

	function byName(a, b) {
		return (
			sortKey(a.platformName).localeCompare(sortKey(b.platformName)) ||
			a.platformName.localeCompare(b.platformName)
		);
	}

	const visible = $derived.by(() => {
		const list = rows.filter(
			(row) =>
				(category === 'all' || row.category === category) &&
				(status === 'all' || row.status === status)
		);
		if (sort === 'name') {
			return list.sort(byName);
		}
		const rank = { available: 0, taken: 1, unknown: 2, invalid: 3 };
		return list.sort((a, b) => rank[a.status] - rank[b.status] || byName(a, b));
	});

	$effect(() => {
		if (!browser) return;

		const name = query;
		if (!name) {
			rows = [];
			counts = { available: 0, taken: 0, unknown: 0, invalid: 0 };
			done = 0;
			running = false;
			complete = false;
			return;
		}

		const cached = cache.get(name);
		if (cached) {
			rows = cached.rows;
			counts = cached.counts;
			done = WEB_TOTAL;
			running = false;
			complete = true;
			return;
		}

		const controller = new AbortController();
		rows = [];
		counts = { available: 0, taken: 0, unknown: 0, invalid: 0 };
		done = 0;
		running = true;
		complete = false;

		void scan(name, {
			signal: controller.signal,
			onResult(row) {
				rows.push(row);
				counts[row.status] += 1;
				done += 1;
			}
		})
			.then(() => {
				if (controller.signal.aborted) return;
				running = false;
				complete = true;
				cache.set(name, { rows: [...rows], counts: { ...counts } });
			})
			.catch(() => {
				if (controller.signal.aborted) return;
				running = false;
				complete = true;
			});

		return () => controller.abort();
	});

	function detail(row) {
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

{#snippet categoryTabs()}
	<div class="tabs" role="group" aria-label="Filter by category">
		{#each CATEGORIES as item}
			<button
				type="button"
				aria-pressed={category === item.id}
				onclick={() => setCategory(item.id)}
			>
				{item.label}
				<span>{item.count}</span>
			</button>
		{/each}
	</div>
{/snippet}

<main class="check">
	<noscript>
		<p class="empty">Namecada checks from your browser. Enable JavaScript to see results.</p>
	</noscript>

	{#if !query}
		<h1>Check a name</h1>
		<p class="empty">Enter a name above to check it.</p>
		{@render categoryTabs()}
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

		{#if complete}
			<p class="app-note">
				{CHECKED_TOTAL - WEB_TOTAL} sources need the app.
				<a href="/download">Check all {CHECKED_TOTAL} →</a>
			</p>
		{/if}

		{@render categoryTabs()}

		<div class="filters">
			<label>
				Status
				<select bind:value={status}>
					{#each STATUS_OPTIONS as [value, label]}
						<option {value}>{label}</option>
					{/each}
				</select>
			</label>
			<label>
				Sort
				<select bind:value={sort}>
					<option value="status">Available first</option>
					<option value="name">Name A–Z</option>
				</select>
			</label>
		</div>

		<div class="result-body" aria-busy={running}>
			{#if visible.length > 0}
				<ul class="result-list" aria-label="Checked sources">
					{#each visible as row (row.id)}
						<li class="result status-{row.status}">
							<a class="result-name" href={row.url} target="_blank" rel="noreferrer noopener">
								{row.platformName}
							</a>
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
