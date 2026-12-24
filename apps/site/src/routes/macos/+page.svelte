<script lang="ts">
	import Page from '#lib/Page.svelte';
	import type { SitePage } from '#lib/types';

	let { data }: { data: { page: SitePage } } = $props();
</script>

<Page page={data.page} />
