<script lang="ts">
  // The slots of a list. The growth rule is the one in CPython's Objects/listobject.c (list_resize).
  const wanted = (size: number, old: number) => {
    const grown = (size + (size >> 3) + 6) & ~3;
    return size - old > grown - size ? (size + 3) & ~3 : grown;
  };
  let length = $state(0);
  let capacity = $state(0);
  let resizes = $state(0);
  let moved = $state(0);
  let last = $state('The list is empty. It has no slots yet.');
  const grow = (front: boolean) => {
    const next = length + 1;
    let text = '';
    if (next > capacity) {
      const was = capacity;
      capacity = wanted(next, length);
      resizes += 1;
      text = `The list was full, so it asked for ${capacity} slots (it had ${was}). `;
    }
    if (front) {
      moved = length;
      text += length === 0 ? 'There was nothing to shift.' : `Every item moved one slot to the right: ${length} references.`;
    } else {
      moved = 0;
      text += text ? 'Then it stored the reference.' : 'A spare slot was free, so nothing else moved.';
    }
    length = next;
    last = text;
  };
  const add = (times: number) => { for (let i = 0; i < times; i++) grow(false); };
  const reset = () => { length = 0; capacity = 0; resizes = 0; moved = 0; last = 'The list is empty. It has no slots yet.'; };
</script>
<div class="board">
  <div class="row">
    <button type="button" class="mono" onclick={() => grow(false)} disabled={length >= 60}>append</button>
    <button type="button" class="mono" onclick={() => add(Math.min(10, 60 - length))} disabled={length >= 60}>append 10</button>
    <button type="button" class="mono" onclick={() => grow(true)} disabled={length >= 60}>insert at 0</button>
    <button type="button" onclick={reset}>Start again</button>
  </div>
  <p class="mono" aria-live="polite">len(a) = {length}, slots = {capacity}, spare = {capacity - length}</p>
  <div class="slots" role="img" aria-label="{length} full slots and {capacity - length} spare slots">
    {#each Array(capacity) as _, i}<span class="slot" class:full={i < length}>{#if i < length}→{/if}</span>{/each}
  </div>
  <p class="mono" aria-live="polite">Times the list asked for a bigger block: {resizes}. References shifted by the last click: {moved}.</p>
  <p class="say" aria-live="polite">{last}</p>
</div>
<style>
  .slots { display: flex; flex-wrap: wrap; gap: 3px; min-height: 2rem; }
  .slot { width: 1.5rem; height: 1.5rem; border: 1.5px dashed var(--line); border-radius: 3px; display: grid; place-items: center; font-family: var(--code); font-size: 0.8rem; }
  .slot.full { background: var(--paper); color: var(--paper-ink); border: 1.5px solid var(--paper); font-weight: 700; }
  button:disabled { opacity: 0.4; cursor: default; }
</style>
