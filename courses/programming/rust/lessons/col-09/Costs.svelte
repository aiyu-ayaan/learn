<script lang="ts">
  // Costs from the table in the documentation of std::collections.
  type Cost = '1' | 'log n' | 'n' | null;
  const kinds = ['Vec', 'VecDeque', 'HashMap', 'BTreeMap', 'BinaryHeap'];
  const tasks: { name: string; cost: Cost[]; pick: string; say: string }[] = [
    { name: 'Add at the end', cost: ['1', '1', null, null, null], pick: 'Vec', say: 'Both are cheap. Where two collections tie, Vec is generally the faster one.' },
    { name: 'Take from the front', cost: ['n', '1', null, null, null], pick: 'VecDeque', say: 'A Vec moves all other items. A VecDeque moves only its front.' },
    { name: 'Item number i', cost: ['1', '1', null, null, null], pick: 'Vec', say: 'The place is calculated from the number. The others have no item number i.' },
    { name: 'Find by key', cost: ['n', 'n', '1', 'log n', null], pick: 'HashMap', say: 'A list has to be searched from the start. A hash goes to the place, and a tree goes down a few levels.' },
    { name: 'Next larger key', cost: ['n', 'n', 'n', 'log n', null], pick: 'BTreeMap', say: 'Only the tree knows what stands next to a key. In a HashMap you would look at everything.' },
    { name: 'Take the largest', cost: ['n', 'n', 'n', 'log n', 'log n'], pick: 'BinaryHeap', say: 'Both work. The heap does only this job. The tree also keeps all keys sorted.' },
  ];
  const sizes = [100, 10_000, 1_000_000];
  let at = $state(0);
  let n = $state(10_000);
  const now = $derived(tasks[at]);
  const steps = (c: Cost) => (c === '1' ? 1 : c === 'n' ? n : Math.ceil(Math.log2(n)));
  const width = (c: Cost) => `${Math.max(2, (100 * Math.log10(steps(c) + 1)) / Math.log10(1_000_001))}%`;
</script>
<div class="board">
  <p>What do you do most often?</p>
  <div class="row">{#each tasks as t, i}<button type="button" aria-pressed={at === i} onclick={() => (at = i)}>{t.name}</button>{/each}</div>
  <div class="row" role="group" aria-label="Number of items"><span>Items</span>{#each sizes as s}<button type="button" aria-pressed={n === s} onclick={() => (n = s)}>{s.toLocaleString('en')}</button>{/each}</div>
  <ul>{#each kinds as k, i}{@const c = now.cost[i]}<li class:pick={k === now.pick}><b class="mono">{k}</b>
    {#if c}<span class="bar"><i style:width={width(c)}></i></span><span>{c === '1' ? 'a fixed number of steps' : `about ${steps(c).toLocaleString('en')} steps`}</span>{:else}<span class="no">not made for this</span>{/if}</li>{/each}</ul>
  <p class="say" aria-live="polite"><b>{now.pick}.</b> {now.say}</p>
</div>
<style>
  ul { list-style: none; margin: 0; padding: 0; display: grid; gap: 4px; }
  li { margin: 0 !important; display: grid; grid-template-columns: 7.5rem minmax(0, 1fr) 12rem; gap: 0.3rem 1rem; align-items: center; min-height: 2.9rem; padding: 0.3rem 0.7rem; border-left: 4px solid transparent; }
  .pick { border-left-color: var(--good); background: var(--raised); } .bar i { display: block; height: 0.8rem; background: var(--soft); } .pick .bar i { background: var(--good); }
  .no { grid-column: 2 / -1; color: var(--soft); }
  @media (max-width: 40rem) { li { grid-template-columns: 1fr; } .no { grid-column: 1; } }
</style>
