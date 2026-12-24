<script lang="ts">
	import { SITE } from './constants';

	interface Props {
		title: string;
		description: string;
		path: string;
		noindex?: boolean;
		robots?: string | null;
		schema?: string | null;
		ogType?: string;
		ogImage?: string;
		ogImageAlt?: string;
	}

	let {
		title,
		description,
		path,
		noindex = false,
		robots = null,
		schema = null,
		ogType = 'website',
		ogImage = `${SITE.url}/banner.png`,
		ogImageAlt = 'Namecada: check one name across domains, package registries and handles.'
	}: Props = $props();

	const canonical = $derived(`${SITE.url}${path}`);
	const robotsContent = $derived(
		robots ??
			(noindex
				? 'noindex,follow'
				: 'index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1')
	);
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={description} />
	<meta name="robots" content={robotsContent} />
	{#if !noindex}
		<link rel="canonical" href={canonical} />
	{/if}
	<meta property="og:type" content={ogType} />
	<meta property="og:site_name" content="Namecada" />
	<meta property="og:url" content={canonical} />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={description} />
	<meta property="og:image" content={ogImage} />
	<meta property="og:image:width" content="1280" />
	<meta property="og:image:height" content="640" />
	<meta property="og:image:alt" content={ogImageAlt} />
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content={title} />
	<meta name="twitter:description" content={description} />
	<meta name="twitter:image" content={ogImage} />
	{#if schema}
		{@html `<script type="application/ld+json">${schema}</script>`}
	{/if}
</svelte:head>
