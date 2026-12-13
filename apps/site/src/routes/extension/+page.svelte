<script>
	import Page from '#lib/Page.svelte';

	let { data } = $props();
</script>

<Page page={data.page} />
