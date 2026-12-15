<script lang="ts">
  // Capacities measured with Go 1.22.2: append one item at a time, and print cap(s) whenever it changes.
  const starts = [
    { code: 'var s []int', cap: 0, next: [1, 2, 4, 8, 16, 32] },
    { code: 'var s []byte', cap: 0, next: [8, 16, 32] },
    { code: 'make([]int, 0, 4)', cap: 4, next: [8, 16, 32] },
  ];
  const limit = 32;
  let which = $state(0);
  let len = $state(0);
  let cap = $state(0);
  let array = $state(1);
  let before = $state<{ cap: number; len: number } | null>(null);
  let event = $state<'start' | 'room' | 'moved'>('start');

  function reset(i: number) {
    which = i; len = 0; cap = starts[i].cap; array = 1; before = null; event = 'start';
  }
  function append() {
    if (len === cap) {
      before = { cap, len };
      cap = starts[which].next.find((c) => c > cap) ?? cap;
      array += 1;
      event = 'moved';
    } else event = 'room';
    len += 1;
  }
  reset(0);
</script>
<div class="board">
  <div class="row" role="group" aria-label="Start with">{#each starts as s, i}<button type="button" class="mono" aria-pressed={which === i} onclick={() => reset(i)}>{s.code}</button>{/each}</div>
  <div class="row"><button type="button" class="mono" disabled={len >= limit} onclick={append}>s = append(s, {len + 1})</button><button type="button" onclick={() => reset(which)}>Start again</button></div>
  <p class="mono facts" aria-live="polite">len {len}, cap {cap}, array no. {cap ? array : '-'}</p>
  <div class="arrays">
    <div><p>Array of s now</p>
      <div class="cells" aria-hidden="true">{#each Array.from({ length: cap }) as _, i}<span class:paper={i < len} class:last={i === len - 1}>{i < len ? i + 1 : ''}</span>{/each}{#if !cap}<em>no array yet</em>{/if}</div></div>
    <div class="old"><p>Array left behind</p>
      <div class="cells" aria-hidden="true">{#if before}{#each Array.from({ length: before.cap }) as _, i}<span class:paper={i < before.len}>{i < before.len ? i + 1 : ''}</span>{/each}{:else}<em>none</em>{/if}</div></div>
  </div>
  <p class="say" aria-live="polite">
    {#if event === 'start'}{cap ? 's has an array with room for ' + cap + ' items and no item yet.' : 's has no array. The first append has to make one.'}
    {:else if event === 'room'}There was room, so append wrote into the same array. Nothing moved.
    {:else}The array was full. append made a bigger one, copied the {before?.len} items into it, and s now points there. The old array is left behind.{/if}
    {#if len >= limit} The picture stops here.{/if}</p>
</div>
<style>
  .facts { font-size: 1.1rem; }
  .arrays { display: grid; gap: 1rem; }
  .arrays p { color: var(--soft); margin-bottom: 0.4rem; }
  .cells { display: flex; flex-wrap: wrap; gap: 3px; min-height: 4.4rem; align-content: flex-start; }
  .cells span { width: 2.2rem; height: 2.1rem; display: grid; place-items: center; border: 1.5px dashed var(--line); font-family: var(--code); font-size: 0.85rem; }
  .cells span.paper { border: 1.5px solid var(--paper); }
  .cells span.last { outline: 3px solid var(--focus); outline-offset: 1px; }
  .old .cells { opacity: 0.55; }
  em { color: var(--soft); }
  button:disabled { opacity: 0.45; cursor: default; }
</style>
