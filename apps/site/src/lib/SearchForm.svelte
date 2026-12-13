<script>
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';

	let { value = '', compact = false, autofocus = false } = $props();

	let input;

	onMount(() => {
		if (autofocus) input?.focus();
	});

	function submit(event) {
		const query = input?.value.trim() ?? '';
		if (!query) {
			event.preventDefault();
			input?.focus();
			return;
		}

		event.preventDefault();
		goto(`/check/?q=${encodeURIComponent(query)}`);
	}
</script>

<form
	class="search-form"
	class:compact
	action="/check/"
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
		required
	/>
	<button class="button" type="submit">Check</button>
</form>
