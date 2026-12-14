<script>
	import { page } from '$app/state';
	import { browser } from '$app/env';
	import Brand from '#lib/Brand.svelte';
	import SearchForm from '#lib/SearchForm.svelte';
	import '../app.css';

	let { children } = $props();

	const onCheck = $derived(page.url.pathname.startsWith('/check'));
	const onHome = $derived(page.url.pathname === '/');
	const showSearch = $derived(onCheck);
	const query = $derived(browser ? (page.url.searchParams.get('q') ?? '') : '');
	const category = $derived(browser ? (page.url.searchParams.get('category') ?? 'all') : 'all');
</script>

{#if !onHome}
	<header class="site-header" class:check-header={onCheck} class:no-search={!showSearch}>
		<Brand />
		{#if showSearch}
			<SearchForm compact value={onCheck ? query : ''} {category} />
		{/if}
	</header>
{/if}

{@render children()}

<footer>
	<nav class="footer-links" aria-label="Footer">
		<a href="/">Home</a>
		<a href="/download">Download</a>
		<a href="/about">About</a>
		<a href="/privacy">Privacy</a>
		<a href="/legal">Legal</a>
	</nav>
</footer>
