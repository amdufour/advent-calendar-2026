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

<img {src} {alt} {loading} {decoding} class={className} {...rest} />
