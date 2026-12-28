<script lang="ts">
	import ICONS from '../content/source-icons.json' with { type: 'json' };

	const ICON_IDS = new Set(ICONS as string[]);

	let { id }: { id: string } = $props();

	const hasIcon = $derived(ICON_IDS.has(id));
</script>

{#if hasIcon}
	<span class={`source-brand-icon source-icon-${id}`} aria-hidden="true"></span>
{:else}
	<span class="source-brand-icon source-icon-empty" aria-hidden="true"></span>
{/if}
