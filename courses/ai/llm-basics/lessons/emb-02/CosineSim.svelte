<script lang="ts">
  // Compare two vectors: the dot product, the lengths and the cosine.
  import { words, cosine } from './vectors.ts';
  const names = Object.keys(words);
  let a = $state('cat');
  let b = $state('dog');
  const va = $derived(words[a]);
  const vb = $derived(words[b]);
  const dot = $derived(va.reduce((s, x, i) => s + x * vb[i], 0));
  const len = (v: number[]) => Math.sqrt(v.reduce((s, x) => s + x * x, 0));
  const score = $derived(cosine(va, vb));
  const verdict = $derived(score > 0.9 ? 'Pointing almost the same way: very similar.' : score > 0.6 ? 'Partly the same way.' : 'Pointing different ways: not similar.');
</script>
<div class="board">
  <div class="row" role="group" aria-label="First word">
    <span>First</span>{#each names as n}<button type="button" class="mono" aria-pressed={a === n} onclick={() => (a = n)}>{n}</button>{/each}
  </div>
  <div class="row" role="group" aria-label="Second word">
    <span>Second</span>{#each names as n}<button type="button" class="mono" aria-pressed={b === n} onclick={() => (b = n)}>{n}</button>{/each}
  </div>
  <div class="vecs mono">
    <span class="paper">{a}: [{va.join(', ')}]</span>
    <span class="paper">{b}: [{vb.join(', ')}]</span>
  </div>
  <p class="say mono" aria-live="polite">
    dot = {dot.toFixed(3)}<br />
    lengths = {len(va).toFixed(3)} × {len(vb).toFixed(3)}<br />
    cosine = <b>{score.toFixed(3)}</b>
  </p>
  <p class="say" aria-live="polite">{verdict}</p>
</div>
<style>
  .vecs { display: grid; gap: 0.4rem; } .vecs span { padding: 0.35rem 0.6rem; overflow-wrap: anywhere; }
  .row span:first-child { min-width: 4rem; color: var(--soft); } b { font-size: 1.4rem; }
</style>
