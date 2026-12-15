<script lang="ts">
  // Numbers measured with Go 1.22.2: HeapAlloc after runtime.GC(), for a 10 MiB buffer and a 10 byte result.
  const ways = [
    { code: 'big[:10]', cap: '10485760', keeps: true },
    { code: 'big[:10:10]', cap: '10', keeps: true },
    { code: 'append([]byte(nil), big[:10]...)', cap: '16', keeps: false },
  ];
  let way = $state(0);
  let dropped = $state(false);
  const now = $derived(ways[way]);
  const alive = $derived(now.keeps && !dropped);
  const heap = $derived(alive ? 10.1 : 0.1);
</script>
<div class="board">
  <div class="row" role="group" aria-label="How small is made">{#each ways as w, i}<button type="button" class="mono" aria-pressed={way === i} onclick={() => (way = i)}>{w.code}</button>{/each}</div>
  <div class="row"><button type="button" class="mono" aria-pressed={dropped} onclick={() => (dropped = !dropped)}>small = nil</button></div>
  <div class="memory" aria-hidden="true">
    <b class="paper small">small</b>
    <span class="arrow">{#if alive}points into{:else if dropped}no longer used{:else}its own 16 bytes{/if}</span>
    <div class="big" class:freed={!alive}><span>{alive ? 'the 10 MiB array of big' : 'the 10 MiB array: freed'}</span></div>
  </div>
  <dl>
    <div><dt>len(small)</dt><dd class="mono">10</dd></div>
    <div><dt>cap(small)</dt><dd class="mono">{dropped ? '-' : now.cap}</dd></div>
    <div><dt>Heap after the garbage collector</dt><dd class="mono">{heap.toFixed(1)} MiB</dd></div>
  </dl>
  <p class="say" aria-live="polite">
    {#if alive}The 10 bytes of small are part of the big array, so the collector keeps the whole array. {now.code === 'big[:10:10]' ? 'Cutting the capacity does not change that.' : ''}
    {:else if dropped}Nothing leads to the array any more, so the collector frees it. The 10 bytes were never worth 10 MiB.
    {:else}The 10 bytes were copied into an array of their own. Nothing leads to the big array, so the collector freed it.{/if}</p>
</div>
<style>
  .memory { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 0.5rem 1rem; align-items: center; }
  .small { padding: 0.6rem 1rem; }
  .arrow { color: var(--soft); }
  .big { grid-column: 1 / -1; min-height: 4.6rem; display: grid; place-items: center; padding: 0.5rem 1rem; background: var(--paper); color: var(--paper-ink); font-family: var(--code); font-weight: 700; text-align: center; }
  .big.freed { background: none; color: var(--soft); border: 1.5px dashed var(--line); font-weight: 400; }
  dl { margin: 0; display: grid; grid-template-columns: repeat(auto-fit, minmax(10rem, 1fr)); gap: 1rem; }
  dt { color: var(--soft); } dd { margin: 0; font-size: 1.2rem; }
</style>
