<script lang="ts">
  // One layer of the toy model, drawn. Attention joins the tokens, the feed-forward step treats each one alone.
  // The numbers in the table come from a real run of the program in the lesson.
  const rows = [
    ['in', '(3, 4)', '[ 0.13 -0.13  0.64  0.1 ]'],
    ['layer 1', '(3, 4)', '[0.8  1.6  1.26 0.55]'],
    ['layer 2', '(3, 4)', '[2.92 7.98 3.49 4.79]'],
    ['layer 3', '(3, 4)', '[ 7.25 23.3   8.03 17.98]'],
  ];
  let mode = $state<'attention' | 'forward'>('attention');
  const xs = [70, 180, 290];
  const text = $derived(mode === 'attention' ? 'Attention: every token takes in the tokens it looks at. Information moves between tokens.' : 'Feed-forward: each token is changed alone, with the same numbers for all tokens. Nothing moves between tokens.');
</script>
<div class="board">
  <div class="row" role="group" aria-label="Part of the layer">
    <button type="button" aria-pressed={mode === 'attention'} onclick={() => (mode = 'attention')}>Attention</button>
    <button type="button" aria-pressed={mode === 'forward'} onclick={() => (mode = 'forward')}>Feed-forward</button>
  </div>
  <svg viewBox="0 0 360 220" role="img" aria-label={text}>
    {#each xs as a}
      {#each xs as b}
        {#if mode === 'attention' || a === b}<line x1={a} y1="170" x2={b} y2="50" stroke="var(--focus)" stroke-width="2" opacity="0.8" />{/if}
      {/each}
    {/each}
    {#each xs as x, i}
      <rect x={x - 28} y="170" width="56" height="30" rx="5" class="cell" /><text {x} y="190" text-anchor="middle" class="t">{['the', 'cat', 'sat'][i]}</text>
      <rect x={x - 28} y="20" width="56" height="30" rx="5" class="cell" /><text {x} y="40" text-anchor="middle" class="t">{['the', 'cat', 'sat'][i]}′</text>
    {/each}
  </svg>
  <p class="say" aria-live="polite">{text}</p>
  <p class="say">One layer is attention, then feed-forward. A layer takes a table of vectors and gives back a table of the same shape, so layers can be stacked. The first token's vector, in the program of this lesson:</p>
  <table>
    <thead><tr><th>After</th><th>Shape</th><th>First token</th></tr></thead>
    <tbody>{#each rows as [a, b, c]}<tr><td>{a}</td><td class="mono">{b}</td><td class="mono">{c}</td></tr>{/each}</tbody>
  </table>
</div>
<style>
  svg { width: 100%; max-width: 30rem; height: auto; }
  .cell { fill: var(--paper); stroke: var(--paper-rule); } .t { font: 700 14px var(--code); fill: var(--paper-ink); }
  table { border-collapse: collapse; width: 100%; } th, td { text-align: left; padding: 0.25rem 0.5rem; border-bottom: 1px solid var(--line); overflow-wrap: anywhere; }
</style>
