<script>
	import PageHead from './PageHead.svelte';

	let { page } = $props();
</script>

<PageHead
	title={page.title}
	description={page.description}
	path={page.path}
	noindex={page.path.endsWith('404.html')}
/>

{@html page.main}
