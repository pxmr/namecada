<script lang="ts">
	import { goto } from '$app/navigation';

	interface Props {
		value?: string;
		compact?: boolean;
		category?: string;
		group?: string;
		clearable?: boolean;
	}

	let {
		value = '',
		compact = false,
		category = 'popular',
		group = 'all',
		clearable = false
	}: Props = $props();

	let input = $state<HTMLInputElement | undefined>();
	let current = $state('');

	$effect(() => {
		current = value;
	});

	export function focus() {
		input?.focus();
	}

	function submit(event: SubmitEvent) {
		event.preventDefault();
		const query = current.trim();
		const params = new URLSearchParams({ q: query });
		if (category && category !== 'popular') params.set('category', category);
		if (category === 'handles' && group && group !== 'all') params.set('group', group);
		if (typeof window !== 'undefined' && window.umami?.track) {
			window.umami.track('check_submitted');
		}
		goto(`/check?${params.toString()}`);
	}

	function clear() {
		current = '';
		input?.focus();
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
	{#if category && category !== 'popular'}
		<input type="hidden" name="category" value={category} />
	{/if}
	{#if category === 'handles' && group && group !== 'all'}
		<input type="hidden" name="group" value={group} />
	{/if}
	<input
		bind:this={input}
		bind:value={current}
		id="search-name"
		name="q"
		type="text"
		placeholder="Enter a name"
		autocomplete="off"
		autocapitalize="none"
		spellcheck="false"
		enterkeyhint="search"
	/>
	{#if clearable && current}
		<button class="search-clear" type="button" aria-label="Clear name" onclick={clear}>
			<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
				<path d="M18 6 6 18M6 6l12 12" />
			</svg>
		</button>
	{/if}
	<button class="button search-submit" type="submit" aria-label="Check">
		<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
			<circle cx="11" cy="11" r="7" />
			<path d="m20 20-4.3-4.3" />
		</svg>
	</button>
</form>
