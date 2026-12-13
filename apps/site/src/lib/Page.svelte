<script>
	import { SITE } from './constants.mjs';

	let { page } = $props();

	const canonical = $derived(`${SITE.url}${page.path}`);
	const notFound = $derived(page.path.endsWith('404.html'));
</script>

<svelte:head>
	<title>{page.title}</title>
	<meta name="description" content={page.description} />
	{#if notFound}
		<meta name="robots" content="noindex" />
	{:else}
		<link rel="canonical" href={canonical} />
	{/if}
	<meta property="og:type" content="website" />
	<meta property="og:site_name" content="Namecada" />
	<meta property="og:url" content={canonical} />
	<meta property="og:title" content={page.title} />
	<meta property="og:description" content={page.description} />
	<meta property="og:image" content={`${SITE.url}/banner.png`} />
	<meta property="og:image:width" content="1280" />
	<meta property="og:image:height" content="640" />
	<meta
		property="og:image:alt"
		content="Namecada: check one name across domains, package registries and handles."
	/>
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:image" content={`${SITE.url}/banner.png`} />
</svelte:head>

{@html page.main}
