<script>
	import PageHead from '#lib/PageHead.svelte';
	import SearchForm from '#lib/SearchForm.svelte';
</script>

<PageHead
	title="Check a name across the open web | Namecada"
	description="Check a name across domain registries, package registries and usernames, directly from your browser."
	path="/"
/>

<main class="home">
	<h1 class="sr-only">Check a name across the open web</h1>
	<SearchForm autofocus />
	<p class="home-tagline">Domains, package registries and usernames.</p>
</main>
