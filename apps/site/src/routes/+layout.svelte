<script>
	import { page } from '$app/state';
	import { browser } from '$app/env';
	import { REPO } from '#lib/constants.mjs';
	import SearchForm from '#lib/SearchForm.svelte';
	import '../app.css';

	let { children } = $props();

	const onCheck = $derived(page.url.pathname.startsWith('/check'));
	const onHome = $derived(page.url.pathname === '/');
	const query = $derived(browser ? (page.url.searchParams.get('q') ?? '') : '');
</script>

<header class="site-header" class:check-header={onCheck} class:wide={onCheck || onHome}>
	<a class="brand" href="/">
		<svg viewBox="0 0 24 24" class="mark" aria-hidden="true">
			<defs>
				<mask id="lens">
					<rect width="24" height="24" fill="black" />
					<path
						d="M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z"
						fill="white"
					/>
					<g
						transform="translate(6.5 6.5) scale(0.5)"
						fill="none"
						stroke="black"
						stroke-width="2.8"
						stroke-linecap="round"
						stroke-linejoin="round"
					>
						<circle cx="11" cy="11" r="8" />
						<path d="m21 21-4.34-4.34" />
					</g>
				</mask>
			</defs>
			<rect width="24" height="24" fill="currentColor" mask="url(#lens)" />
		</svg>
		<span>Namecada</span>
	</a>

	{#if onCheck}
		<SearchForm compact value={query} />
	{:else if !onHome}
		<nav class="site-nav" aria-label="Primary">
			<a href="/download/">Downloads</a>
			<a href="/about/">About</a>
		</nav>
	{/if}
</header>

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
	<footer class:wide={onCheck || onHome}>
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
			<a href="/web/">Web</a>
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
