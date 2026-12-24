<script lang="ts">
	import PageHead from './PageHead.svelte';
	import { serializeJsonLd } from './schema';
	import type { SitePage } from './types';

	let { page }: { page: SitePage } = $props();
	const schema = $derived(page.schema ? serializeJsonLd(page.schema) : null);
</script>

<PageHead
	title={page.title}
	description={page.description}
	path={page.path}
	noindex={page.noindex === true || page.path.endsWith('404.html')}
	robots={page.robots}
	{schema}
	ogType={page.ogType ?? 'website'}
	ogImage={page.ogImage}
/>

{@html page.main ?? ''}
