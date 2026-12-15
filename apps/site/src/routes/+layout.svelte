<script>
	import { page } from '$app/state';
	import { browser } from '$app/env';
	import Brand from '#lib/Brand.svelte';
	import { CATEGORIES } from '#lib/checker.js';
	import SearchForm from '#lib/SearchForm.svelte';
	import '../app.css';

	let { children } = $props();

	const onCheck = $derived(page.url.pathname.startsWith('/check'));
	const onHome = $derived(page.url.pathname === '/');
	const showSearch = $derived(onCheck);
	const query = $derived(browser ? (page.url.searchParams.get('q') ?? '') : '');
	const rawCategory = $derived(browser ? (page.url.searchParams.get('category') ?? 'all') : 'all');
	const category = $derived(
		CATEGORIES.some((item) => item.id === rawCategory) ? rawCategory : 'all'
	);

	function categoryHref(id) {
		const params = new URLSearchParams();
		if (query) params.set('q', query);
		if (id !== 'all') params.set('category', id);
		const search = params.toString();
		return search ? `/check?${search}` : '/check';
	}
</script>

{#if !onHome}
	<header class="site-header" class:check-header={onCheck} class:no-search={!showSearch}>
		<div class="site-header-inner">
			<Brand />
			{#if showSearch}
				<SearchForm compact clearable value={onCheck ? query : ''} {category} />
				<nav class="header-categories" aria-label="Filter by category">
					{#each CATEGORIES as item (item.id)}
						<a
							href={categoryHref(item.id)}
							aria-current={category === item.id ? 'page' : undefined}
						>
							{item.label}
						</a>
					{/each}
				</nav>
			{/if}
		</div>
	</header>
{/if}

{@render children()}

<footer>
	<nav class="footer-links" aria-label="Footer">
		{#if !onHome}
			<a href="/">Home</a>
		{/if}
		<a href="/download">Download</a>
		<a href="/about">About</a>
		<a href="/privacy">Privacy</a>
		<a href="/legal">Legal</a>
	</nav>
</footer>
