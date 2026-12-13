<script>
	import PageHead from '#lib/PageHead.svelte';
	import SearchForm from '#lib/SearchForm.svelte';

	let { data } = $props();
</script>

<PageHead
	title="Check a name across the open web | Namecada"
	description={`Check a name across domain registries, package registries and usernames. The browser checks ${data.web} sources; the app checks all ${data.checked}.`}
	path="/"
/>

<main class="home">
	<h1>Check a name across the open web.</h1>
	<p class="lede">Domains, package registries and usernames, checked together on your device.</p>

	<SearchForm autofocus />

	<p class="note">
		{data.web} sources checked here; the app checks all {data.checked}.
	</p>
	<p class="home-links">
		<a href="/download/">Get the app</a>
		<span aria-hidden="true">·</span>
		<a href="/web/">What this checks</a>
	</p>
</main>
