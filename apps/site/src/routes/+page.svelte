<script>
	import Brand from '#lib/Brand.svelte';
	import PageHead from '#lib/PageHead.svelte';
	import SearchForm from '#lib/SearchForm.svelte';
</script>

<PageHead
	title="Check a name across the open web | Namecada"
	description="Check a name across domain registries, package registries and usernames, directly from your browser."
	path="/"
/>

<main class="home">
	<Brand large linked={false} />
	<SearchForm autofocus />
	<h1 class="home-tagline">Check a name across the open web.</h1>
</main>
