<script lang="ts">
  // Sizes and positions measured with size_of, pointer offsets and -Zprint-type-sizes, rustc 1.100.1, 64-bit.
  type Name = 'Byte' | 'Num' | 'Text';
  const all: { name: Name; code: string; size: number }[] = [
    { name: 'Byte', code: 'Byte(u8)', size: 1 }, { name: 'Num', code: 'Num(u32)', size: 4 }, { name: 'Text', code: 'Text(String)', size: 24 },
  ];
  let on = $state<Record<Name, boolean>>({ Byte: true, Num: true, Text: false });
  const total = $derived(on.Text ? 24 : on.Num ? 8 : on.Byte ? 2 : 0);
  /** Bytes of the mark that says which variant it is. */
  const tag = $derived(on.Text ? 8 : on.Num && !on.Byte ? 4 : total ? 1 : 0);
  const start = (name: Name) => (on.Text ? (name === 'Text' ? 0 : 8) : name === 'Num' ? 4 : 1);
  const rows = $derived([{ name: 'Quit', code: 'Quit', size: 0, at: 0 }, ...all.filter((v) => on[v.name]).map((v) => ({ ...v, at: start(v.name) }))]);
  const kind = (row: { name: string; size: number; at: number }, i: number) =>
    row.size && i >= row.at && i < row.at + row.size ? 'data' : i < tag && row.name !== 'Text' ? 'tag' : 'unused';
  const say = $derived(
    !total ? 'With only one variant there is nothing to tell apart, and nothing to store.'
    : on.Text ? 'No extra byte for the mark. A String has capacities that can never occur, and the compiler uses those numbers to mark the other variants.'
    : on.Num ? 'The u32 must start at a multiple of 4. So the mark and the unused bytes take 4 bytes together.'
    : 'One byte for the mark, one for the data.');
</script>
<div class="board">
  <p>Which variants does the enum have, next to <code>Quit</code>?</p>
  <div class="row">{#each all as v}<button type="button" class="mono" aria-pressed={on[v.name]} onclick={() => (on[v.name] = !on[v.name])}>{v.code}</button>{/each}</div>
  <p aria-live="polite"><b class="total">{total} bytes</b> for every value of this enum</p>
  <div class="rows">
    {#each rows as row}
      <span class="mono">{row.code}</span>
      <div class="cells" role="img" aria-label={`${row.name}: ${row.size} bytes of data, ${total} bytes in total`}>{#each { length: total } as _, i}<span class={kind(row, i)}></span>{:else}<small>0 bytes</small>{/each}</div>
    {/each}
  </div>
  <ul class="key"><li><span class="tag"></span>Mark</li><li><span class="data"></span>Data</li><li><span class="unused"></span>Not used</li></ul>
  <p class="say" aria-live="polite">{say}</p>
</div>
<style>
  .total { font-size: 1.6rem; }
  .rows { display: grid; grid-template-columns: max-content minmax(0, 1fr); gap: 0.7rem 1rem; align-items: center; }
  .cells { display: flex; gap: 2px; min-height: 2rem; align-items: center; }
  .cells span { flex: 0 1 1.7rem; min-width: 0; height: 2rem; }
  .data { background: var(--paper); }
  .tag { background: var(--good); }
  .unused { outline: 1.5px dashed var(--off); outline-offset: -2px; }
  .key { list-style: none; display: flex; flex-wrap: wrap; gap: 0.4rem 1.5rem; margin: 0; padding: 0; color: var(--soft); }
  .key li { margin: 0; display: flex; align-items: center; gap: 0.5rem; }
  .key span { width: 1.1rem; height: 1.1rem; }
  @media (max-width: 48rem) { .rows { grid-template-columns: minmax(0, 1fr); gap: 0.3rem; } .cells { margin-bottom: 0.5rem; } }
</style>
