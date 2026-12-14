<script lang="ts">
  // What a decimal number really stores. Shared by the lessons on floating point.
  let { wide, narrow }: { wide: string; narrow: string } = $props();
  const sums = [
    { code: '0.1 + 0.2', a: 0.1, b: 0.2, want: 0.3 },
    { code: '0.5 + 0.25', a: 0.5, b: 0.25, want: 0.75 },
    { code: '0.1 + 0.7', a: 0.1, b: 0.7, want: 0.8 },
    { code: '16777216 + 1', a: 16777216, b: 1, want: 16777217 },
  ];
  let at = $state(0);
  let small = $state(false);
  const now = $derived(sums[at]);
  const fit = $derived(small ? Math.fround : (x: number) => x);
  const sum = $derived(fit(fit(now.a) + fit(now.b)));
  const want = $derived(fit(now.want));
  const digits = (x: number) => x.toFixed(x >= 1000 ? 0 : 25).replace(/(\.\d*?)0+$/, '$1').replace(/\.$/, '');
</script>
<div class="board">
  <div class="row" role="group" aria-label="Calculation">{#each sums as s, i}<button type="button" class="mono" aria-pressed={at === i} onclick={() => (at = i)}>{s.code}</button>{/each}</div>
  <div class="row" role="group" aria-label="Type"><button type="button" class="mono" aria-pressed={!small} onclick={() => (small = false)}>{wide}</button><button type="button" class="mono" aria-pressed={small} onclick={() => (small = true)}>{narrow}</button></div>
  <dl aria-live="polite">
    {#each [['First', fit(now.a)], ['Second', fit(now.b)], ['Sum', sum], [`${now.want} is stored as`, want]] as const as [label, x]}<div><dt>{label}</dt><dd class="mono paper">{digits(x)}</dd></div>{/each}
  </dl>
  <p class="say" aria-live="polite"><b>{sum === want && digits(want) === String(now.want) ? 'Exact.' : sum === want ? 'Equal.' : 'Not equal.'}</b>
    {#if digits(sum) === String(now.want)}These numbers are sums of halves, quarters and so on, or whole numbers with enough room.
    {:else if now.want > 1000}A {narrow} has room for about 7 digits. The next number after 16777216 is 16777218.
    {:else if sum === want}The stored numbers are a little off, and the errors happen to agree this time.
    {:else}Each number is a little off, and the sum ends up beside the number that stands for {now.want}.{/if}</p>
</div>
<style>
  dl { margin: 0; display: grid; gap: 4px; } dl div { display: grid; grid-template-columns: 11rem minmax(0, 1fr); align-items: center; gap: 0.3rem 1rem; } dt { color: var(--soft); }
  dd { margin: 0; padding: 0.3rem 0.6rem; overflow-wrap: anywhere; } @media (max-width: 48rem) { dl div { grid-template-columns: minmax(0, 1fr); } }
</style>
