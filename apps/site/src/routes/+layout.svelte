<script>
	import { page } from '$app/state';
	import { browser } from '$app/env';
	import { REPO } from '#lib/constants.mjs';
	import Brand from '#lib/Brand.svelte';
	import SearchForm from '#lib/SearchForm.svelte';
	import '../app.css';

	let { children } = $props();

	const onCheck = $derived(page.url.pathname.startsWith('/check'));
	const onHome = $derived(page.url.pathname === '/');
	const query = $derived(browser ? (page.url.searchParams.get('q') ?? '') : '');
</script>

{#if !onHome}
	<header class="site-header" class:check-header={onCheck} class:wide={onCheck}>
		<Brand />

		{#if onCheck}
			<SearchForm compact value={query} />
		{:else}
			<nav class="site-nav" aria-label="Primary">
				<a href="/download/">Downloads</a>
				<a href="/about/">About</a>
			</nav>
		{/if}
	</header>
{/if}

{@render children()}

{#if onHome}
	<footer class="compact">
		<a href="/download/">Downloads</a>
		<a href="/about/">About</a>
		<a href="/privacy/">Privacy</a>
		<a href="/legal/">Legal</a>
		<a href={REPO}>GitHub</a>
	</footer>
{:else}
	<footer class:wide={onCheck}>
		<div class="footer-group">
			<p class="footer-title">Install</p>
			<a href="/android/">Android</a>
			<a href="/linux/">Linux</a>
			<a href="/macos/">macOS</a>
			<a href="/windows/">Windows</a>
			<a href="/extension/">Extension</a>
		</div>
		<div class="footer-group">
			<p class="footer-title">Project</p>
			<a href="/">Home</a>
			<a href="/download/">Downloads</a>
			<a href="/about/">About</a>
			<a href={REPO}>GitHub</a>
		</div>
		<div class="footer-group">
			<p class="footer-title">Legal</p>
			<a href="/privacy/">Privacy</a>
			<a href="/legal/">Legal</a>
		</div>
	</footer>
{/if}
