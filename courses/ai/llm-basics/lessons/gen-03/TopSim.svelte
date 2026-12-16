<script lang="ts">
  // Cut off the unlikely tokens with top-k or top-p, then renormalise. Same numbers as the lesson.
  const tokens = ['the', 'a', 'cat', 'dog', 'car', 'zebra'];
  const probs = [0.4, 0.25, 0.15, 0.1, 0.07, 0.03];
  let kind = $state<'k' | 'p'>('p');
  let k = $state(3);
  let p = $state(0.85);
  const kept = $derived.by(() => {
    if (kind === 'k') return k;
    let run = 0;
    for (let i = 0; i < probs.length; i++) {
      run += probs[i];
      if (run >= p) return i + 1;
    }
    return probs.length;
  });
  const total = $derived(probs.slice(0, kept).reduce((a, b) => a + b, 0));
</script>
<div class="board">
  <div class="row" role="group" aria-label="Method">
    <button type="button" aria-pressed={kind === 'k'} onclick={() => (kind = 'k')}>Top-k</button>
    <button type="button" aria-pressed={kind === 'p'} onclick={() => (kind = 'p')}>Top-p</button>
  </div>
  {#if kind === 'k'}
    <div class="row" role="group" aria-label="k">
      <span>k</span>{#each [1, 2, 3, 4, 5, 6] as x}<button type="button" class="mono" aria-pressed={k === x} onclick={() => (k = x)}>{x}</button>{/each}
    </div>
  {:else}
    <div class="row" role="group" aria-label="p">
      <span>p</span>{#each [0.3, 0.5, 0.7, 0.85, 0.95, 0.99] as x}<button type="button" class="mono" aria-pressed={p === x} onclick={() => (p = x)}>{x}</button>{/each}
    </div>
  {/if}
  <ul class="bars" aria-live="polite">
    {#each tokens as w, i}
      <li class:cut={i >= kept}>
        <span class="mono">{w}</span>
        <span class="bar" style:width="{probs[i] * 250}%"></span>
        <span class="mono">{probs[i].toFixed(2)} {i < kept ? `→ ${(probs[i] / total).toFixed(3)}` : 'cut off'}</span>
      </li>
    {/each}
  </ul>
  <p class="say" aria-live="polite">{kept} of 6 tokens are kept. Their probabilities add up to {total.toFixed(2)}, so each is divided by {total.toFixed(2)} to make the shares add up to 1 again.</p>
</div>
<style>
  .row span:first-child { color: var(--soft); min-width: 1rem; }
  .bars { list-style: none; margin: 0; padding: 0; display: grid; gap: 0.5rem; }
  .bars li { display: grid; grid-template-columns: 3.5rem minmax(0, 1fr); gap: 0.1rem 0.6rem; align-items: center; }
  .bar { height: 0.8rem; background: var(--focus); border-radius: 3px; min-width: 2px; max-width: 100%; }
  .bars li > .mono:last-child { grid-column: 2; font-size: 0.85rem; color: var(--soft); }
  .cut .bar { background: var(--line); } .cut { opacity: 0.7; }
</style>
