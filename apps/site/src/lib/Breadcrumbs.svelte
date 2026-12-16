<script>
	let { items = [] } = $props();
</script>

<nav class="breadcrumbs" aria-label="Breadcrumb">
	<ol>
		{#each items as item, index (item.path)}
			<li>
				{#if index < items.length - 1}
					<a href={item.path}>{item.name}</a>
				{:else}
					<span aria-current="page">{item.name}</span>
				{/if}
			</li>
		{/each}
	</ol>
</nav>
