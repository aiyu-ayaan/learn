<script lang="ts">
  // Sizes and results checked with rustc 1.100.1.
  const kinds = [
    { name: 'f64', define: '// no type of your own', way: 'f64', time: 'f64', make: ['100.0', '10.0'], ok: true, say: 'The two values are in the wrong order, and nobody notices. 10 divided by 100 is 0.1.' },
    { name: 'Alias', define: 'type Meters = f64;\ntype Seconds = f64;', way: 'Meters', time: 'Seconds', make: ['100.0', '10.0'], ok: true, say: 'An alias is only a second name for f64. The mistake still gets through.' },
    { name: 'Newtype', define: 'struct Meters(f64);\nstruct Seconds(f64);', way: 'Meters', time: 'Seconds', make: ['Meters(100.0)', 'Seconds(10.0)'], ok: false, say: 'Now they are two types. The compiler refuses the call, and the bytes are still the same.' },
  ];
  let at = $state(0);
  const now = $derived(kinds[at]);
</script>
<div class="board">
  <div class="row">{#each kinds as k, i}<button type="button" aria-pressed={at === i} onclick={() => (at = i)}>{k.name}</button>{/each}</div>
  <pre>{now.define}{'\n\n'}fn speed(way: {now.way}, time: {now.time}) -> f64{'\n\n'}let way = {now.make[0]};{'\n'}let time = {now.make[1]};{'\n'}speed(time, way)</pre>
  <div class="values">
    {#each [['way', now.way, '100.0'], ['time', now.time, '10.0']] as [name, type, value]}
      <div><span class="mono">{name}: {type}</span><span class="paper">{value}</span><span>8 bytes</span></div>
    {/each}
  </div>
  <p aria-live="polite"><b class:good={!now.ok}>{now.ok ? 'Compiles, and gives 0.1' : 'error[E0308]: arguments to this function are incorrect'}</b></p>
  <p class="say" aria-live="polite">{now.say}</p>
</div>
<style>
  pre { min-height: 13em; white-space: pre-wrap; overflow-wrap: anywhere; }
  .values { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 1rem; max-width: 32rem; }
  .values div { display: grid; gap: 0.3rem; }
  .values span:last-child { color: var(--soft); }
  .paper { line-height: 2.8rem; text-align: center; }
  .good { color: var(--good); }
</style>
