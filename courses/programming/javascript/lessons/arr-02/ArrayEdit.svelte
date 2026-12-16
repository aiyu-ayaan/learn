<script lang="ts">
  // Interactive simulator for arr-02: shows how array items stay put on push/pop and shift indexes on shift/unshift/splice.
  const start = ['a', 'b', 'c', 'd'];
  let items = $state([...start]);
  let moved = $state<number[]>([]);
  let lastAction = $state('Ready. Pick an edit to see which items change index.');
  let nextChar = $state(0);
  const letters = ['x', 'y', 'z', 'w'];

  function pickChar() {
    const ch = letters[nextChar % letters.length];
    nextChar += 1;
    return ch;
  }

  function doPush() {
    const ch = pickChar();
    items = [...items, ch];
    moved = [];
    lastAction = `push('${ch}') adds at the end (length ${items.length}). 0 existing items moved.`;
  }

  function doPop() {
    if (!items.length) {
      moved = [];
      lastAction = 'pop() on an empty array returns undefined. Nothing moved.';
      return;
    }
    const out = items[items.length - 1];
    items = items.slice(0, -1);
    moved = [];
    lastAction = `pop() removes '${out}' from the end. 0 remaining items moved.`;
  }

  function doUnshift() {
    const ch = pickChar();
    const count = items.length;
    items = [ch, ...items];
    moved = items.slice(1).map((_, i) => i + 1);
    lastAction = `unshift('${ch}') inserts at index 0. ${count} existing ${count === 1 ? 'item' : 'items'} shifted right.`;
  }

  function doShift() {
    if (!items.length) {
      moved = [];
      lastAction = 'shift() on an empty array returns undefined. Nothing moved.';
      return;
    }
    const out = items[0];
    items = items.slice(1);
    moved = items.map((_, i) => i);
    lastAction = `shift() removes '${out}' from index 0. ${items.length} ${items.length === 1 ? 'item' : 'items'} shifted left.`;
  }

  function doSpliceMiddle() {
    if (items.length < 2) {
      moved = [];
      lastAction = 'Need at least 2 items to splice at index 1.';
      return;
    }
    const out = items[1];
    items = [...items.slice(0, 1), ...items.slice(2)];
    moved = items.slice(1).map((_, i) => i + 1);
    lastAction = `splice(1, 1) removes '${out}' at index 1. ${moved.length} trailing ${moved.length === 1 ? 'item' : 'items'} shifted left.`;
  }

  function reset() {
    items = [...start];
    moved = [];
    nextChar = 0;
    lastAction = 'Reset to [a, b, c, d].';
  }
</script>

<div class="board">
  <div class="row">
    <button type="button" class="mono" onclick={doPush}>push</button>
    <button type="button" class="mono" onclick={doPop}>pop</button>
    <button type="button" class="mono" onclick={doUnshift}>unshift</button>
    <button type="button" class="mono" onclick={doShift}>shift</button>
    <button type="button" class="mono" onclick={doSpliceMiddle}>splice(1, 1)</button>
    <button type="button" onclick={reset}>Reset</button>
  </div>
  <div class="slots" aria-live="polite">
    {#if items.length === 0}
      <p class="empty">(empty array, length 0)</p>
    {:else}
      {#each items as item, i}
        <div class="slot" class:shifted={moved.includes(i)}>
          <span class="idx mono">[{i}]</span>
          <span class="paper mono">'{item}'</span>
        </div>
      {/each}
    {/if}
  </div>
  <p class="say" aria-live="polite">{lastAction}</p>
</div>

<style>
  .slots { display: flex; flex-wrap: wrap; gap: 0.5rem; min-height: 4.5rem; align-items: center; }
  .slot { display: flex; flex-direction: column; align-items: center; gap: 0.25rem; padding: 0.4rem; border: 1.5px solid var(--line); }
  .slot.shifted { border-color: var(--focus); }
  .idx { font-size: 0.85rem; color: var(--soft); }
  .paper { padding: 0.35rem 0.75rem; font-weight: 700; }
  .empty { color: var(--soft); }
</style>
