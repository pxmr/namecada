<script>
	import { goto } from '$app/navigation';

	let { value = '', compact = false, category = 'all' } = $props();

	let input;

	function submit(event) {
		event.preventDefault();
		const query = input?.value.trim() ?? '';
		const params = new URLSearchParams({ q: query });
		if (category && category !== 'all') params.set('category', category);
		goto(`/check?${params.toString()}`);
	}
</script>

<form
	class="search-form"
	class:compact
	action="/check"
	method="get"
	role="search"
	onsubmit={submit}
>
	<label class="sr-only" for="search-name">Name to check</label>
	<input
		bind:this={input}
		{value}
		id="search-name"
		name="q"
		type="text"
		placeholder="Enter a name"
		autocomplete="off"
		autocapitalize="none"
		spellcheck="false"
		enterkeyhint="search"
	/>
	<button class="button search-submit" type="submit" aria-label="Check">
		<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
			<circle cx="11" cy="11" r="7" />
			<path d="m20 20-4.3-4.3" />
		</svg>
	</button>
</form>
