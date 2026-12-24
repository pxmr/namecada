<script lang="ts">
	import Brand from '#lib/Brand.svelte';
	import PageHead from '#lib/PageHead.svelte';
	import SearchForm from '#lib/SearchForm.svelte';
	import { CATEGORY_META } from '#lib/categories';
	import {
		organization,
		website,
		webApplication,
		webPage,
		graph,
		serializeJsonLd
	} from '#lib/schema';
	import { CONTENT_UPDATED } from '#lib/constants';
	import type { SiteData } from '#lib/types';

	let { data }: { data: SiteData } = $props();

	const title = 'Name availability checker | Namecada';
	const description =
		'Check whether a name is available as a domain, username, package name or Web3 name. One pass across 520 checked sources, running on your device.';
	const schema = $derived(
		serializeJsonLd(
			graph(
				organization(),
				website(),
				webApplication({ sources: data.total, checked: data.checked }),
				webPage({ path: '/', title, description, updated: CONTENT_UPDATED })
			)
		)
	);
</script>

<PageHead {title} {description} path="/" noindex={false} robots={null} {schema} />

<main id="main-content" class="home">
	<div class="home-hero">
		<div class="home-top">
			<Brand large linked={false} />
			<h1 class="home-tagline">Check if a name is available before you commit to it.</h1>
		</div>
		<div class="home-search">
			<SearchForm />
		</div>
		<nav class="home-filters" aria-label="Check a category">
			{#each CATEGORY_META as item (item.id)}
				<a href={`/check?category=${item.id}`}>
					{#if item.id === 'domains'}
						<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
							<circle cx="12" cy="12" r="10" />
							<path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" />
							<path d="M2 12h20" />
						</svg>
					{:else if item.id === 'handles'}
						<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
							<circle cx="12" cy="12" r="4" />
							<path d="M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-4 8" />
						</svg>
					{:else if item.id === 'packages'}
						<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
							<path
								d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"
							/>
							<path d="m7.5 4.27 9 5.15" />
							<path d="m3.3 7 8.7 5 8.7-5" />
							<path d="M12 22V12" />
						</svg>
					{:else if item.id === 'web3'}
						<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
							<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
							<path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
						</svg>
					{/if}
					<span>{item.label}</span>
				</a>
			{/each}
		</nav>
	</div>
	<p class="home-answer">
		Namecada is an open-source name availability checker for domains, usernames, package registries and Web3 names.
	</p>
</main>
