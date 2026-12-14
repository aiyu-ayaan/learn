<script lang="ts">
  let a = $state([1, 2, 3]);
  let b = $state([2, 3, 4]);
  const ops = [
    { name: 'intersection', say: 'What is in both.', keep: (x: boolean, y: boolean) => x && y },
    { name: 'union', say: 'What is in at least one of them. Each value appears once.', keep: (x: boolean, y: boolean) => x || y },
    { name: 'difference', say: 'What is in a, but not in b. Here the order of a and b matters.', keep: (x: boolean, y: boolean) => x && !y },
    { name: 'symmetric_difference', say: 'What is in exactly one of them.', keep: (x: boolean, y: boolean) => x !== y },
  ];
  let at = $state(0);
  const result = $derived([1, 2, 3, 4, 5].filter((n) => ops[at].keep(a.includes(n), b.includes(n))));
  const flip = (set: number[], n: number) => (set.includes(n) ? set.filter((x) => x !== n) : [...set, n].sort());
</script>
<div class="board">
  <div class="set"><b class="mono">a</b><div class="row" role="group" aria-label="Set a">{#each [1, 2, 3, 4, 5] as n}<button type="button" class="mono" aria-pressed={a.includes(n)} onclick={() => (a = flip(a, n))}>{n}</button>{/each}</div></div>
  <div class="set"><b class="mono">b</b><div class="row" role="group" aria-label="Set b">{#each [1, 2, 3, 4, 5] as n}<button type="button" class="mono" aria-pressed={b.includes(n)} onclick={() => (b = flip(b, n))}>{n}</button>{/each}</div></div>
  <div class="row">{#each ops as o, i}<button type="button" class="mono" aria-pressed={at === i} onclick={() => (at = i)}>{o.name}</button>{/each}</div>
  <div class="out" aria-live="polite"><p class="mono">a.{ops[at].name}(&amp;b)</p><div class="row">{#each result as n (n)}<span class="paper">{n}</span>{:else}<span>nothing</span>{/each}</div></div>
  <p class="say" aria-live="polite">{ops[at].say}</p>
</div>
<style>
  .set { display: flex; align-items: center; gap: 1rem; } .board .set button { min-width: 2.75rem; padding: 0.4rem 0.6rem; }
  .out { border-top: 1px solid var(--line); padding-top: 1rem; } .out .row { min-height: 3.4rem; } .paper { padding: 0.5rem 1rem; }
</style>
