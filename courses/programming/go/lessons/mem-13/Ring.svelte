<script lang="ts">
  // The ring buffer of the lesson, size 5. Pop leaves the old item in the array, as the Go code does.
  const size = 5;
  let data = $state<(number | null)[]>(Array(size).fill(null));
  let start = $state(0);
  let n = $state(0);
  let next = $state(1);
  let said = $state('The buffer is empty. start is 0 and n is 0.');
  const end = $derived((start + n) % size);
  const used = (i: number) => (i - start + size) % size < n;

  function push() {
    const at = end;
    const full = n === size;
    data[at] = next;
    if (full) start = (start + 1) % size; else n += 1;
    said = full
      ? `Full. Push wrote ${next} over the oldest item, in cell ${at}, and moved start to ${start}. n stays ${size}.`
      : `Push wrote ${next} in cell ${at} = (start + n) % ${size}. n is ${n}.`;
    next += 1;
  }
  function pop() {
    if (n === 0) { said = 'Empty. Pop gives back 0 and false.'; return; }
    const v = data[start];
    start = (start + 1) % size;
    n -= 1;
    said = `Pop gave back ${v}, from the oldest cell. start moved to ${start}, and n is ${n}. The old number stays in the array, but no longer counts.`;
  }
  function reset() { data = Array(size).fill(null); start = 0; n = 0; next = 1; said = 'The buffer is empty. start is 0 and n is 0.'; }
</script>
<div class="board">
  <div class="row"><button type="button" class="mono" onclick={push}>Push({next})</button><button type="button" class="mono" onclick={pop}>Pop()</button><button type="button" onclick={reset}>Start again</button></div>
  <div class="cells" role="img" aria-label={`Ring of ${size} cells. start ${start}, n ${n}, next write at cell ${end}.`}>
    {#each data as item, i}
      <div class="cell"><b class:paper={used(i)} class:stale={!used(i) && item !== null}>{item ?? ''}</b><small>{i}</small>
        <em>{#if i === start && n > 0}start{/if}{#if i === start && n > 0 && i === end}, {/if}{#if i === end}write{/if}</em></div>
    {/each}
  </div>
  <p class="mono facts" aria-live="polite">start {start}, n {n}, write at ({start} + {n}) % {size} = {end}</p>
  <p class="say" aria-live="polite">{said}</p>
</div>
<style>
  .cells { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 4px; max-width: 34rem; }
  .cell { display: grid; justify-items: center; gap: 0.15rem; }
  .cell b { width: 100%; min-height: 3rem; display: grid; place-items: center; border: 1.5px dashed var(--line); font-family: var(--code); font-size: 1.2rem; }
  .cell b.paper { border: 1.5px solid var(--paper); }
  .cell b.stale { color: var(--soft); }
  small { color: var(--soft); }
  em { font-style: normal; font-size: 0.85rem; min-height: 2.6em; text-align: center; overflow-wrap: anywhere; color: var(--focus); }
  .facts { font-size: 1.05rem; }
</style>
