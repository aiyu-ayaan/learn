<script lang="ts">
  // Softmax of the scores divided by a temperature. Same scores as the lesson.
  const tokens = ['cat', 'dog', 'car'];
  const logits = [2.0, 1.0, 0.1];
  const temps = [0.2, 0.5, 1, 2, 5];
  let t = $state(1);
  const probs = $derived.by(() => {
    const s = logits.map((x) => x / t);
    const m = Math.max(...s);
    const e = s.map((x) => Math.exp(x - m));
    const sum = e.reduce((a, b) => a + b, 0);
    return e.map((x) => x / sum);
  });
</script>
<div class="board">
  <div class="row" role="group" aria-label="Temperature">
    <span>Temperature</span>{#each temps as x}<button type="button" class="mono" aria-pressed={t === x} onclick={() => (t = x)}>{x}</button>{/each}
  </div>
  <ul class="bars" aria-live="polite">
    {#each tokens as w, i}
      <li><span class="mono">{w}</span><span class="bar" style:width="{probs[i] * 100}%"></span><span class="mono">{probs[i].toFixed(3)}</span></li>
    {/each}
  </ul>
  <p class="say" aria-live="polite">{t < 1 ? 'Low temperature: the top token takes almost everything.' : t === 1 ? 'Temperature 1: the plain softmax of the last lesson.' : 'High temperature: the shares move towards equal.'}</p>
</div>
<style>
  .row span:first-child { color: var(--soft); }
  .bars { list-style: none; margin: 0; padding: 0; display: grid; gap: 0.5rem; }
  .bars li { display: grid; grid-template-columns: 3rem minmax(0, 1fr) 4rem; gap: 0.6rem; align-items: center; }
  .bar { height: 0.8rem; background: var(--focus); border-radius: 3px; min-width: 2px; transition: width 0.15s; }
  @media (prefers-reduced-motion: reduce) { .bar { transition: none; } }
</style>
