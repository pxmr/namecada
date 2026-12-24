<script lang="ts">
	import ContentPage from '#lib/ContentPage.svelte';
	import type { SitePage } from '#lib/types';

	let { data }: { data: { page: SitePage } } = $props();
</script>

<ContentPage page={data.page} />
