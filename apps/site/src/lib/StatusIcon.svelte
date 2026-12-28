<script lang="ts">
	let { status }: { status: string } = $props();
</script>

<svg
	class="status-icon"
	data-spin={status === 'checking' ? 'true' : undefined}
	viewBox="0 0 24 24"
	width="16"
	height="16"
	fill="none"
	stroke="currentColor"
	stroke-width="2"
	stroke-linecap="round"
	stroke-linejoin="round"
	aria-hidden="true"
	focusable="false"
>
	{#if status === 'available'}
		<circle cx="12" cy="12" r="10" />
		<path d="m16 9-5.5 5.5L8 12" />
	{:else if status === 'taken'}
		<circle cx="12" cy="12" r="10" />
		<path d="m15 9-6 6" />
		<path d="m9 9 6 6" />
	{:else if status === 'unknown'}
		<circle cx="12" cy="12" r="10" />
		<path d="M9 9.5a3 2.5 0 016 0c0 2-2 2-3 3.5" />
		<path d="M12 17h.01" />
	{:else if status === 'invalid'}
		<circle cx="12" cy="12" r="10" />
		<line x1="9" x2="15" y1="15" y2="9" />
	{:else if status === 'checking'}
		<path d="M21 12a9 9 0 1 1-6.219-8.56" />
	{:else}
		<circle cx="12" cy="12" r="10" />
		<path d="M8 12h8" />
	{/if}
</svg>
