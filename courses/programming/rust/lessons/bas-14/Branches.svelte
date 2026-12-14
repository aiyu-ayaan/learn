<script lang="ts">
  const orders = [
    { name: 'Coldest first', limits: [{ below: 0, word: 'ice' }, { below: 20, word: 'cool' }, { below: 30, word: 'warm' }] },
    { name: 'Warmest first', limits: [{ below: 30, word: 'warm' }, { below: 20, word: 'cool' }, { below: 0, word: 'ice' }] },
  ];
  let order = $state(0);
  let t = $state(10);
  const limits = $derived(orders[order].limits);
  /** The first limit that is true. After the last one comes else. */
  const hit = $derived.by(() => { const i = limits.findIndex((l) => t < l.below); return i < 0 ? limits.length : i; });
  const word = $derived(limits[hit]?.word ?? 'hot');
  const result = (i: number) => (i < hit ? 'false' : i === hit ? 'true' : 'not checked');
</script>
<div class="board">
  <div class="row"><span>t is</span>{#each [-5, 10, 25, 35] as v}<button type="button" class="mono" aria-pressed={t === v} onclick={() => (t = v)}>{v}</button>{/each}</div>
  <div class="row">{#each orders as o, i}<button type="button" aria-pressed={order === i} onclick={() => (order = i)}>{o.name}</button>{/each}</div>
  <ol aria-live="polite">
    {#each limits as l, i}
      <li class:hit={i === hit} class:off={i > hit}><code>{i ? 'else if' : 'if'} t &lt; {l.below} {'{'} "{l.word}" {'}'}</code><span>{result(i)}</span></li>
    {/each}
    <li class:hit={hit === limits.length} class:off={hit < limits.length}><code>else {'{'} "hot" {'}'}</code><span>{hit === limits.length ? 'runs' : 'skipped'}</span></li>
  </ol>
  <p class="say" aria-live="polite">The value of the whole <code>if</code> is <b>"{word}"</b>.{#if order === 1 && t < 20}&nbsp;That is not what we wanted. {t} is less than 30, so the first condition is already true, and the others are never checked.{/if}</p>
</div>
<style>
  ol { list-style: none; margin: 0; padding: 0; border-top: 1px solid var(--line); }
  li { margin: 0 !important; display: flex; flex-wrap: wrap; justify-content: space-between; gap: 0.2rem 1rem; padding: 0.6rem 0.8rem; border-bottom: 1px solid var(--line); border-left: 4px solid transparent; }
  .hit { border-left-color: var(--good); background: var(--raised); font-weight: 700; }
  .off { color: var(--off); }
  li code { background: none; padding: 0; }
</style>
