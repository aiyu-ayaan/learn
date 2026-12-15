<script lang="ts">
  // The index table of a dict with small whole-number keys. For an int, hash(k) == k, so the model is exact:
  // it was checked against the real table of CPython 3.14.6 (see the lesson). Other keys hash differently.
  const keysToAdd = [1, 9, 17, 2, 10, 3];
  let added = $state<number[]>([]);
  const place = (idx: number[], key: number, at: number, size: number) => {
    const mask = size - 1;
    let i = key & mask;
    let perturb = key;
    const path = [i];
    while (idx[i] !== -1) {
      if (at >= 0 && idx[i] === at) break;
      perturb >>= 5;
      i = (i * 5 + perturb + 1) & mask;
      path.push(i);
    }
    return { i, path };
  };
  const model = $derived.by(() => {
    let size = 8;
    let idx: number[] = Array(8).fill(-1);
    const entries: number[] = [];
    let note = 'The dict is empty. It starts with a table of 8 slots, and room for 5 entries.';
    let path: number[] = [];
    let resized = false;
    for (const key of added) {
      resized = false;
      const found = entries.indexOf(key);
      if (found >= 0) { path = place(idx, key, found, size).path; note = `${key} is already a key. The probe finds its entry, so the value is replaced and nothing new is stored.`; continue; }
      if (entries.length === Math.floor((size * 2) / 3)) {
        size = 1 << (entries.length * 3 - 1).toString(2).length;
        idx = Array(size).fill(-1);
        entries.forEach((k, j) => { idx[place(idx, k, -1, size).i] = j; });
        resized = true;
      }
      const { i, path: p } = place(idx, key, -1, size);
      entries.push(key);
      idx[i] = entries.length - 1;
      path = p;
      const home = key & (size - 1);
      note = p.length === 1
        ? `Key ${key}: ${key} & ${size - 1} = ${home}. Slot ${home} was free, so the entry number ${entries.length - 1} goes there.`
        : `Key ${key}: its first slot is ${key} & ${size - 1} = ${home}, but that slot is taken. This is a collision. The next slot to try is worked out from the key, and it is ${p.slice(1).join(', then ')}. Slot ${i} is free.`;
      if (resized) note = `The table had no room left, so the dict built a table of ${size} slots and put every key in again. ` + note;
    }
    return { size, idx, entries, note, path };
  });
  const last = $derived(model.path.length ? model.path[model.path.length - 1] : -1);
</script>
<div class="board">
  <div class="row">
    {#each keysToAdd as k}<button type="button" class="mono" onclick={() => (added = [...added, k])} disabled={added.length >= 12}>d[{k}] = ...</button>{/each}
    <button type="button" onclick={() => (added = [])}>Start again</button>
  </div>
  <div>
    <p class="mono">Table of {model.size} slots (what the key leads to)</p>
    <div class="table" role="list">
      {#each model.idx as e, i}
        <div class="cell" role="listitem" class:tried={model.path.includes(i)} class:last={i === last}>
          <span class="n">slot {i}</span>
          <span class="paper">{e === -1 ? '' : `entry ${e}`}</span>
        </div>
      {/each}
    </div>
  </div>
  <div>
    <p class="mono">Entries, in the order they came in</p>
    <div class="row">{#each model.entries as k, j}<span class="paper box">{j}: {k}</span>{:else}<span class="mono">none</span>{/each}</div>
  </div>
  <p class="say" aria-live="polite">{model.note}</p>
</div>
<style>
  .table { display: grid; grid-template-columns: repeat(auto-fill, minmax(4.6rem, 1fr)); gap: 0.4rem; margin-top: 0.4rem; }
  .cell { display: grid; gap: 0.15rem; padding: 0.25rem; border: 1.5px dashed var(--line); border-radius: 4px; }
  .cell.tried { border-style: solid; border-color: var(--soft); }
  .cell.last { border-color: var(--good); border-width: 3px; }
  .n { font-size: 0.8rem; color: var(--soft); font-family: var(--code); }
  .cell .paper { min-height: 1.6rem; padding: 0.1rem 0.3rem; font-size: 0.85rem; text-align: center; }
  .box { padding: 0.15rem 0.5rem; }
  button:disabled { opacity: 0.4; cursor: default; }
</style>
