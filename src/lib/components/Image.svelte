<script>
	const {
		src,
		alt = '',
		loading = 'lazy',
		decoding = 'async',
		class: className = '',
		...rest
	} = $props();

	if (!src) {
		throw new Error('<Image> requires a src');
	}
</script>

<!-- eslint-disable-next-line local/no-img-in-svelte -->
<img {src} {alt} {loading} {decoding} class={className} {...rest} />
