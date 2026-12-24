<script lang="ts">
	let { large = false, linked = true }: { large?: boolean; linked?: boolean } = $props();
</script>

{#snippet mark()}
	<svg viewBox="0 0 24 24" class="mark" aria-hidden="true">
		<defs>
			<mask id="lens">
				<rect width="24" height="24" fill="black" />
				<path
					d="M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z"
					fill="white"
				/>
				<g
					transform="translate(6.5 6.5) scale(0.5)"
					fill="none"
					stroke="black"
					stroke-width="2.8"
					stroke-linecap="round"
					stroke-linejoin="round"
				>
					<circle cx="11" cy="11" r="8" />
					<path d="m21 21-4.34-4.34" />
				</g>
			</mask>
		</defs>
		<rect width="24" height="24" fill="currentColor" mask="url(#lens)" />
	</svg>
	<span>Namecada</span>
{/snippet}

{#if linked}
	<a class="brand" class:large href="/">{@render mark()}</a>
{:else}
	<div class="brand" class:large>{@render mark()}</div>
{/if}
