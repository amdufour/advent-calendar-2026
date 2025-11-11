<script>
  const { data } = $props();

  const text = $derived(data?.data);
</script>

<article class="max-w-3xl mx-auto space-y-4">
  {#if text}
    <h1 class="text-3xl font-semibold">{text?.title}</h1>
    <p class="text-slate-500">{text?.subtitle}</p> 
  {/if}
</article>
