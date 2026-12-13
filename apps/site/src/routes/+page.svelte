<script>
	import { onMount } from 'svelte';
	import Page from '#lib/Page.svelte';

	let { data } = $props();

	onMount(() => {
		void import('#lib/checker.js').then(({ mount }) => mount());
	});
</script>

<Page page={data.page} />
