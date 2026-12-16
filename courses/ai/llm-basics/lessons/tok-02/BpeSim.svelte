<script lang="ts">
  // Builds a vocabulary by merging the most common pair, one merge at a time. The data comes from a real run: see merges.ts.
  import { steps } from './merges.ts';
  let at = $state(0);
  const now = $derived(steps[at]);
  const pieces = $derived([...new Set(steps[at].words.flatMap(([, , p]) => p))]);
</script>
<div class="board">
  <div class="row">
    <button type="button" onclick={() => (at = Math.max(0, at - 1))} disabled={at === 0}>Back</button>
    <button type="button" onclick={() => (at = Math.min(steps.length - 1, at + 1))} disabled={at === steps.length - 1}>Merge the most common pair</button>
    <button type="button" onclick={() => (at = 0)} disabled={at === 0}>Start again</button>
  </div>
  <p class="say" aria-live="polite">
    {#if now.merge}Merge {at}: <b class="mono">{now.merge[0]}</b> + <b class="mono">{now.merge[1]}</b> became <b class="mono">{now.merge[0] + now.merge[1]}</b>. This pair appeared {now.seen} times.{:else}Start: every word is one piece per letter. <span class="mono">_</span> marks the end of a word.{/if}
  </p>
  <ul class="words" aria-live="polite">
    {#each now.words as [word, count, parts]}
      <li><span class="n">{word} × {count}</span>{#each parts as p}<span class="paper mono piece">{p}</span>{/each}</li>
    {/each}
  </ul>
  <p class="say">Pieces in use now: <span class="mono">{pieces.join(' ')}</span> ({pieces.length})</p>
</div>
<style>
  .words { list-style: none; margin: 0; padding: 0; display: grid; gap: 0.5rem; }
  .words li { display: flex; flex-wrap: wrap; gap: 4px; align-items: center; }
  .n { min-width: 6rem; color: var(--soft); }
  .piece { padding: 0.2rem 0.5rem; font-weight: 700; }
</style>
