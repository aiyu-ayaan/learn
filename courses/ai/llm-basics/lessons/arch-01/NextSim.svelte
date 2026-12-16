<script lang="ts">
  // Builds a sentence one word at a time from counted word pairs. The counts come from a real run: see next.ts.
  import { next, text } from './next.ts';
  let out = $state(['the']);
  const last = $derived(out[out.length - 1]);
  const options = $derived(next[last] ?? []);
  const pick = (w: string) => (out = [...out, w]);
</script>
<div class="board">
  <p class="say">Text it learned from: <span class="mono">{text}</span></p>
  <p class="paper mono sentence" aria-live="polite">{out.join(' ')}</p>
  <p class="say" aria-live="polite">The words that came after <b class="mono">{last}</b>, and how often:</p>
  <ul class="bars" aria-live="polite">
    {#each options as [w, n, total]}
      <li>
        <button type="button" class="mono" onclick={() => pick(w)}>{w}</button>
        <span class="bar" style:width="{(n / total) * 100}%"></span>
        <span class="mono">{n} of {total} = {(n / total).toFixed(3)}</span>
      </li>
    {/each}
  </ul>
  <div class="row">
    <button type="button" onclick={() => pick(options[0][0])}>Pick the most likely word</button>
    <button type="button" onclick={() => (out = ['the'])} disabled={out.length === 1}>Start again</button>
  </div>
</div>
<style>
  .sentence { padding: 0.5rem 0.75rem; overflow-wrap: anywhere; }
  .bars { list-style: none; margin: 0; padding: 0; display: grid; gap: 0.4rem; }
  .bars li { display: grid; grid-template-columns: 6rem minmax(0, 1fr); gap: 0.25rem 0.6rem; align-items: center; }
  .bars button { white-space: nowrap; }
  .bar { height: 0.7rem; background: var(--focus); border-radius: 3px; grid-column: 2; min-width: 2px; }
  .bars li .mono:last-child { grid-column: 2; font-size: 0.85rem; color: var(--soft); }
</style>
