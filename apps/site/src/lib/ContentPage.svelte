<script lang="ts">
	import PageHead from './PageHead.svelte';
	import Breadcrumbs from './Breadcrumbs.svelte';
	import SearchForm from './SearchForm.svelte';
	import { serializeJsonLd } from './schema';
	import type { SitePage } from './types';

	let { page }: { page: SitePage } = $props();
	const schema = $derived(page.schema ? serializeJsonLd(page.schema) : null);
</script>

<PageHead
	title={page.title}
	description={page.description}
	path={page.path}
	noindex={page.noindex === true}
	robots={page.robots}
	{schema}
	ogType={page.ogType ?? 'website'}
	ogImage={page.ogImage}
/>

<main id="main-content" class={page.mainClass ?? 'content-page'}>
	{#if page.breadcrumbs?.length}
		<Breadcrumbs items={page.breadcrumbs} />
	{/if}
	{#if page.h1}
		<h1>{@html page.h1}</h1>
	{/if}
	{#if page.intro}
		<div class="page-intro">{@html page.intro}</div>
	{/if}
	{#if page.checker}
		<div class="inline-check">
			<SearchForm category={page.checker} />
		</div>
	{/if}
	{#if page.body}
		{@html page.body}
	{/if}
</main>
