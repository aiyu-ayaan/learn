<script lang="ts">
  const start = [30, 10, 40, 10, 20];
  type Item = { id: number; n: number };
  let next = 5;
  let items = $state<Item[]>(start.map((n, id) => ({ id, n })));
  let code = $state('let mut v = vec![30, 10, 40, 10, 20];');
  let say = $state('Five numbers, side by side. Choose a method, and watch which items have to move.');
  let out = $state('');

  // Each method changes the list and tells what came out and what it costs.
  const ops: { code: string; need: number; run: () => [string, string] }[] = [
    { code: 'v.push(99)', need: 0, run: () => { items.push({ id: next++, n: 99 }); return ['', 'A new item at the end. Nothing else moves.']; } },
    { code: 'v.insert(1, 99)', need: 1, run: () => { const moved = items.length - 1; items.splice(1, 0, { id: next++, n: 99 }); return ['', `Room is made at index 1. Items that moved one place to the right: ${moved}.`]; } },
    { code: 'v.pop()', need: 0, run: () => { const x = items.pop(); return [x ? `Some(${x.n})` : 'None', x ? 'The last item comes out. Nothing else moves.' : 'There is nothing left, so you get None. No panic.']; } },
    { code: 'v.remove(1)', need: 2, run: () => { const [x] = items.splice(1, 1); return [`${x.n}`, `Item 1 comes out. Items that moved one place to the left: ${items.length - 1}. The order stays.`]; } },
    { code: 'v.swap_remove(1)', need: 2, run: () => { const x = items[1]; const last = items.pop()!; if (last !== x) items[1] = last; return [`${x.n}`, 'Item 1 comes out, and the last item takes its place. At most one item moves, but the order changes.']; } },
    { code: 'v.retain(|n| *n > 15)', need: 0, run: () => { const before = items.length; items = items.filter((x) => x.n > 15); return ['', `Keeps what passes the test. Removed: ${before - items.length}.`]; } },
    { code: 'v.sort()', need: 0, run: () => { items = [...items].sort((a, b) => a.n - b.n); return ['', 'Smallest first. Equal items keep their order.']; } },
    { code: 'v.dedup()', need: 0, run: () => { const before = items.length; items = items.filter((x, i) => !i || x.n !== items[i - 1].n); return ['', before === items.length ? 'No equal neighbours, so nothing is removed. Equal items that stand apart are not found: sort first.' : `Removes an item that equals its neighbour on the left. Removed: ${before - items.length}.`]; } },
  ];
  function run(op: (typeof ops)[number]) { [out, say] = op.run(); code = `${op.code};`; }
  function reset() { items = start.map((n) => ({ id: next++, n })); code = 'let mut v = vec![30, 10, 40, 10, 20];'; out = ''; say = 'Five numbers again.'; }
</script>
<div class="board">
  <div class="row">{#each ops as op}<button type="button" class="mono" disabled={items.length < op.need} onclick={() => run(op)}>{op.code}</button>{/each}<button type="button" onclick={reset}>Start again</button></div>
  <ol aria-label="Items of v">{#each items as item, i (item.id)}<li><b class="paper">{item.n}</b><small class="mono">{i}</small></li>{:else}<li class="none">empty</li>{/each}</ol>
  <p class="mono" aria-live="polite">{code}{#if out}&ensp;gives {out}{/if}</p>
  <p class="say" aria-live="polite">{say}</p>
</div>
<style>
  ol { list-style: none; margin: 0; padding: 0; display: flex; flex-wrap: wrap; gap: 0.6rem 3px; min-height: 5rem; align-content: start; }
  li { display: grid; justify-items: center; gap: 0.2rem; margin: 0 !important; }
  li b { min-width: 3rem; padding: 0.6rem 0.4rem; text-align: center; }
  li small, .none { color: var(--soft); }
  button:disabled { opacity: 0.45; cursor: default; }
</style>
