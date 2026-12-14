<script lang="ts">
  // Every result was printed by a Rust program, rustc 1.100.1. undefined: does not fit. '': fits without names.
  type Result = string | undefined;
  const no = undefined;
  const groups: { name: string; values: string[]; patterns: { code: string; say: string; results: Result[] }[] }[] = [
    { name: 'Numbers', values: ['0', '3', '5', '9'], patterns: [
      { code: '3', say: 'One exact value.', results: [no, '', no, no] },
      { code: '1 | 3 | 7', say: '| means or.', results: [no, '', no, no] },
      { code: '1..=5', say: 'A range. With ..= the end belongs to it.', results: [no, '', '', no] },
      { code: '5..', say: 'A range without an end: 5 and everything above.', results: [no, no, '', ''] },
      { code: 'small @ 1..=5', say: '@ tests the value and also gives it a name.', results: [no, 'small = 3', 'small = 5', no] },
      { code: '_', say: 'Fits everything, and stores nothing.', results: ['', '', '', ''] },
    ] },
    { name: 'Lists', values: ['[]', '[10]', '[10, 20]', '[10, 20, 30]'], patterns: [
      { code: '[]', say: 'Only the empty list.', results: ['', no, no, no] },
      { code: '[a, b]', say: 'Exactly two items.', results: [no, no, 'a = 10, b = 20', no] },
      { code: '[first, ..]', say: '.. stands for any number of items, also none.', results: [no, 'first = 10', 'first = 10', 'first = 10'] },
      { code: '[first, .., last]', say: 'At least two items, because first and last are two places.', results: [no, no, 'first = 10, last = 20', 'first = 10, last = 30'] },
      { code: '[first, rest @ ..]', say: 'rest is a slice with all other items.', results: [no, 'first = 10, rest = []', 'first = 10, rest = [20]', 'first = 10, rest = [20, 30]'] },
      { code: '[_, 20, ..]', say: 'The second item must be 20. The first one can be anything.', results: [no, no, '', ''] },
    ] },
    { name: 'Nested', values: ['None', 'Some((0, 4))', 'Some((7, 0))', 'Some((7, 4))'], patterns: [
      { code: 'None', say: 'A variant without data.', results: ['', no, no, no] },
      { code: 'Some(_)', say: 'There is a value, and we do not care which.', results: [no, '', '', ''] },
      { code: 'Some((x, 0))', say: 'Patterns can stand inside patterns. The second number must be 0.', results: [no, no, 'x = 7', no] },
      { code: 'Some((x, _))', say: 'Takes the first number and ignores the second.', results: [no, 'x = 0', 'x = 7', 'x = 7'] },
      { code: 'Some((0, y) | (y, 0))', say: 'Two shapes. Both must give the same names.', results: [no, 'y = 4', 'y = 7', no] },
      { code: 'Some(p @ (1..=9, _))', say: '@ works for a whole part, too.', results: [no, no, 'p = (7, 0)', 'p = (7, 4)'] },
    ] },
  ];
  let group = $state(0);
  let at = $state(2);
  const now = $derived(groups[group]);
  const pattern = $derived(now.patterns[at]);
</script>
<div class="board">
  <div class="row">{#each groups as g, i}<button type="button" aria-pressed={group === i} onclick={() => { group = i; at = 2; }}>{g.name}</button>{/each}</div>
  <div><p class="label">Pattern</p><div class="row">{#each now.patterns as p, i}<button type="button" class="mono" aria-pressed={at === i} onclick={() => (at = i)}>{p.code}</button>{/each}</div></div>
  <p class="say" aria-live="polite">{pattern.say}</p>
  <ul aria-live="polite">
    {#each now.values as value, i}{@const result = pattern.results[i]}
      <li class:off={result === undefined}><span class="paper">{value}</span><span>{result === undefined ? 'does not fit' : 'fits'}</span><b class="mono">{result ?? ''}</b></li>
    {/each}
  </ul>
</div>
<style>
  .label { color: var(--soft); margin-bottom: 0.4rem; }
  .say { min-height: 1.6em; }
  ul { list-style: none; margin: 0; padding: 0; border-top: 1px solid var(--line); }
  li { margin: 0 !important; display: grid; grid-template-columns: 9.5rem 7rem minmax(0, 1fr); gap: 0.2rem 1rem; align-items: center; padding: 0.5rem 0; border-bottom: 1px solid var(--line); }
  .paper { padding: 0.3rem 0.6rem; justify-self: start; }
  .off { color: var(--off); }
  .off .paper { opacity: 0.55; }
  @media (max-width: 48rem) { li { grid-template-columns: 9.5rem minmax(0, 1fr); } li b { grid-column: 1 / -1; min-height: 1.5em; overflow-wrap: anywhere; } }
</style>
