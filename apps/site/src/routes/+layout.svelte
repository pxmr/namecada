<script lang="ts">
	import { tick } from 'svelte';
	import { page } from '$app/state';
	import { browser } from '$app/env';
	import Brand from '#lib/Brand.svelte';
	import { CATEGORIES } from '#lib/categories';
	import { HANDLE_GROUPS } from '#lib/handle-groups';
	import SearchForm from '#lib/SearchForm.svelte';
	import '../app.css';
	import type { Snippet } from 'svelte';

	let { children }: { children: Snippet } = $props();

	let headerSearch = $state<{ focus: () => void } | undefined>();
	const onCheck = $derived(page.url.pathname.startsWith('/check'));
	const onHome = $derived(page.url.pathname === '/');
	const showSearch = $derived(onCheck);
	const query = $derived(browser ? (page.url.searchParams.get('q') ?? '') : '');
	const rawCategory = $derived(
		browser ? (page.url.searchParams.get('category') ?? 'popular') : 'popular'
	);
	const category = $derived(
		CATEGORIES.some((item) => item.id === rawCategory) ? rawCategory : 'popular'
	);
	const rawGroup = $derived(browser ? (page.url.searchParams.get('group') ?? 'all') : 'all');
	const handleGroup = $derived(
		category === 'handles' && HANDLE_GROUPS.some((item) => item.id === rawGroup)
			? rawGroup
			: 'all'
	);

	$effect(() => {
		if (!browser || !onCheck || query) return;
		void tick().then(() => headerSearch?.focus());
	});

	function categoryHref(id: string): string {
		const params = new URLSearchParams();
		if (query) params.set('q', query);
		if (id !== 'popular') params.set('category', id);
		if (id === 'handles' && handleGroup !== 'all') params.set('group', handleGroup);
		const search = params.toString();
		return search ? `/check?${search}` : '/check';
	}
</script>

<a class="skip-link" href="#main-content">Skip to main content</a>

{#if !onHome}
	<header class="site-header" class:check-header={onCheck} class:no-search={!showSearch}>
		<div class="site-header-inner">
			<Brand />
			{#if showSearch}
				<SearchForm
					bind:this={headerSearch}
					compact
					clearable
					value={onCheck ? query : ''}
					{category}
					group={handleGroup}
				/>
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

<footer class:home-footer={onHome}>
	{#if onHome}
		<nav class="footer-links" aria-label="Footer">
			<a href="/sources">Sources</a>
			<a href="/guides">Guides</a>
			<a href="/download">Download</a>
			<a href="/about">About</a>
			<a href="/privacy">Privacy</a>
			<a href="/legal">Legal</a>
		</nav>
	{:else}
		<div class="footer-inner">
			<nav class="footer-groups" aria-label="Footer">
				<div class="footer-group">
					<span class="footer-title">Checkers</span>
					<a href="/">Name checker</a>
					<a href="/domain-name-checker">Domains</a>
					<a href="/username-checker">Usernames</a>
					<a href="/package-name-checker">Packages</a>
					<a href="/web3-name-checker">Web3</a>
				</div>
				<div class="footer-group">
					<span class="footer-title">Explore</span>
					<a href="/sources">Sources</a>
					<a href="/guides">Guides</a>
					<a href="/alternatives">Alternatives</a>
					<a href="/research">Research</a>
					<a href="/mcp">MCP</a>
				</div>
				<div class="footer-group">
					<span class="footer-title">Product</span>
					<a href="/download">Download</a>
					<a href="/android">Android</a>
					<a href="/linux">Linux</a>
					<a href="/macos">macOS</a>
					<a href="/windows">Windows</a>
					<a href="/extension">Extensions</a>
				</div>
				<div class="footer-group">
					<span class="footer-title">About</span>
					<a href="/about">About</a>
					<a href="/press">Press</a>
					<a href="/privacy">Privacy</a>
					<a href="/legal">Legal</a>
				</div>
			</nav>
		</div>
	{/if}
</footer>
