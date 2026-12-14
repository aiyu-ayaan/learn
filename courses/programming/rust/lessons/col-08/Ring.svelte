<script lang="ts">
  const SIZE = 6;
  let kind = $state<'queue' | 'heap'>('queue');
  // The queue: a block used as a ring. `head` is the place of the first item.
  let head = $state(0);
  let queue = $state<number[]>([1, 2, 3]);
  let next = 4;
  const place = (i: number) => queue[(i - head + SIZE) % SIZE];
  // The heap: each parent is at least as large as its two children.
  let heap = $state<number[]>([9, 7, 4, 3]);
  const arrivals = [8, 2, 10, 5, 6, 1];
  let turn = $state(0);
  let say = $state('Three items. The front is at place 0.');
  function push(back: boolean) {
    const n = next++;
    if (back) queue.push(n); else { head = (head + SIZE - 1) % SIZE; queue.unshift(n); }
    say = `${n} is stored at place ${back ? (head + queue.length - 1) % SIZE : head}. No other item moves.`;
  }
  function pop(back: boolean) {
    const n = back ? queue.pop() : queue.shift();
    if (n === undefined) { say = 'The queue is empty, so you get None.'; return; }
    if (!back) head = (head + 1) % SIZE;
    say = `Some(${n}) comes out. ` + (back ? 'No other item moves.' : `No other item moves. Only the front is now at place ${head}.`);
  }
  function heapPush() {
    const n = arrivals[turn++ % arrivals.length];
    const h = [...heap, n]; let i = h.length - 1, swaps = 0;
    while (i && h[(i - 1) >> 1] < h[i]) { const p = (i - 1) >> 1; [h[p], h[i]] = [h[i], h[p]]; i = p; swaps++; }
    heap = h; say = `${n} starts at the end and changes places with a smaller parent. Swaps: ${swaps}.`;
  }
  function heapPop() {
    if (!heap.length) { say = 'The heap is empty, so you get None.'; return; }
    const h = [...heap], top = h[0], last = h.pop()!; let swaps = 0;
    if (h.length) { h[0] = last; let i = 0; for (;;) { let c = 2 * i + 1; if (c >= h.length) break; if (c + 1 < h.length && h[c + 1] > h[c]) c++; if (h[c] <= h[i]) break; [h[c], h[i]] = [h[i], h[c]]; i = c; swaps++; } }
    heap = h; say = `Some(${top}) comes out: the largest. The last item goes to the top and sinks. Swaps: ${swaps}.`;
  }
  function choose(k: typeof kind) { kind = k; say = k === 'queue' ? `Items: ${queue.length}. The front is at place ${head}.` : 'The largest number is at the top. The rest is only partly sorted.'; }
  const rows = $derived([heap.slice(0, 1), heap.slice(1, 3), heap.slice(3, 7)]);
</script>
<div class="board">
  <div class="row"><button type="button" class="mono" aria-pressed={kind === 'queue'} onclick={() => choose('queue')}>VecDeque</button><button type="button" class="mono" aria-pressed={kind === 'heap'} onclick={() => choose('heap')}>BinaryHeap</button></div>
  {#if kind === 'queue'}
    <div class="row">
      <button type="button" class="mono" disabled={queue.length === SIZE} onclick={() => push(false)}>push_front</button><button type="button" class="mono" onclick={() => pop(false)}>pop_front</button>
      <button type="button" class="mono" disabled={queue.length === SIZE} onclick={() => push(true)}>push_back</button><button type="button" class="mono" onclick={() => pop(true)}>pop_back</button>
    </div>
    <ol>{#each { length: SIZE } as _, i}<li><b class={place(i) === undefined ? 'free' : 'paper'}>{place(i) ?? ''}</b><small>{i}</small><small class="end">{queue.length && i === head ? 'front' : ''}</small></li>{/each}</ol>
    <p>In order: <span class="mono">[{queue.join(', ')}]</span></p>
  {:else}
    <div class="row"><button type="button" class="mono" disabled={heap.length === 7} onclick={heapPush}>push({arrivals[turn % arrivals.length]})</button><button type="button" class="mono" onclick={heapPop}>pop</button></div>
    <div class="tree">{#each rows as row, r}<div style:grid-template-columns="repeat({2 ** r}, 1fr)">{#each row as n}<b class="paper">{n}</b>{/each}</div>{/each}</div>
    <p>In memory: <span class="mono">[{heap.join(', ')}]</span></p>
  {/if}
  <p class="say" aria-live="polite">{say}{#if kind === 'queue' && queue.length === SIZE}{' '}Now the block is full. The next push would move all items to a larger one.{/if}</p>
</div>
<style>
  ol { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(6, minmax(0, 4rem)); gap: 3px; min-height: 7.6rem; align-content: start; }
  li { margin: 0 !important; display: grid; justify-items: center; gap: 0.2rem; } li b { width: 100%; height: 3.2rem; display: grid; place-items: center; }
  .free { border: 1.5px dashed var(--line); } small { color: var(--soft); } .end { color: var(--good); font-weight: 700; }
  .tree { display: grid; gap: 0.6rem; max-width: 26rem; min-height: 7.6rem; align-content: start; } .tree div { display: grid; justify-items: center; } .tree b { min-width: 3rem; padding: 0.4rem; text-align: center; }
  button:disabled { opacity: 0.45; cursor: default; }
</style>
