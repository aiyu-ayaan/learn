<script lang="ts">
  // Results from real runs with rustc 1.100.1 (edition 2024) on x86_64-unknown-linux-gnu:
  // DefaultLayout: size=8, align=4, offsets=(a:4, b:0, c:5)
  // CLayout: size=12, align=4, offsets=(a:0, b:4, c:8)
  // CReordered: size=8, align=4, offsets=(b:0, a:4, c:5)
  // PackedLayout: size=6, align=1, offsets=(a:0, b:1, c:5)
  // Meters (repr(transparent)): size=4, align=4, offset(raw)=0
  interface Cell {
    index: number;
    kind: 'a' | 'b' | 'c' | 'raw' | 'pad';
    label: string;
  }

  interface LayoutCase {
    name: string;
    size: number;
    align: number;
    padding: number;
    offsets: string;
    code: string;
    cells: Cell[];
    say: string;
  }

  const makeCells = (spec: Array<Cell['kind']>): Cell[] =>
    spec.map((kind, index) => ({
      index,
      kind,
      label: kind === 'pad' ? 'pad' : kind,
    }));

  const layouts: LayoutCase[] = [
    {
      name: 'repr(Rust)',
      size: 8,
      align: 4,
      padding: 2,
      offsets: 'b: 0, a: 4, c: 5',
      code: 'struct DefaultLayout {\n    a: u8,\n    b: u32,\n    c: u8,\n}',
      cells: makeCells(['b', 'b', 'b', 'b', 'a', 'c', 'pad', 'pad']),
      say: 'By default Rust may reorder fields to shrink padding. In rustc 1.100.1 it placed b (4 B) first, then a and c, leaving only 2 trailing padding bytes (8 bytes total).',
    },
    {
      name: 'repr(C)',
      size: 12,
      align: 4,
      padding: 6,
      offsets: 'a: 0, b: 4, c: 8',
      code: '#[repr(C)]\nstruct CLayout {\n    a: u8,\n    b: u32,\n    c: u8,\n}',
      cells: makeCells(['a', 'pad', 'pad', 'pad', 'b', 'b', 'b', 'b', 'c', 'pad', 'pad', 'pad']),
      say: 'repr(C) keeps fields in declaration order to match C. Because b needs 4-byte alignment, 3 padding bytes sit after a and 3 trailing bytes round the total up to 12.',
    },
    {
      name: 'repr(C) reordered',
      size: 8,
      align: 4,
      padding: 2,
      offsets: 'b: 0, a: 4, c: 5',
      code: '#[repr(C)]\nstruct CReordered {\n    b: u32,\n    a: u8,\n    c: u8,\n}',
      cells: makeCells(['b', 'b', 'b', 'b', 'a', 'c', 'pad', 'pad']),
      say: 'Listing the largest-alignment field first inside repr(C) cuts the size from 12 bytes to 8 while keeping a fixed, C-compatible field order.',
    },
    {
      name: 'repr(C, packed)',
      size: 6,
      align: 1,
      padding: 0,
      offsets: 'a: 0, b: 1, c: 5',
      code: '#[repr(C, packed)]\nstruct PackedLayout {\n    a: u8,\n    b: u32,\n    c: u8,\n}',
      cells: makeCells(['a', 'b', 'b', 'b', 'b', 'c']),
      say: 'packed lowers struct alignment to 1 and removes all padding (6 bytes). Because b sits at offset 1, taking &p.b is refused (E0793): copy p.b out instead.',
    },
    {
      name: 'repr(transparent)',
      size: 4,
      align: 4,
      padding: 0,
      offsets: 'raw: 0 (_unit: 0 B)',
      code: '#[repr(transparent)]\nstruct Meters {\n    raw: u32,\n    _unit: PhantomData<u8>,\n}',
      cells: makeCells(['raw', 'raw', 'raw', 'raw']),
      say: 'repr(transparent) guarantees the exact same size (4), alignment (4), and ABI as its single non-zero-sized field u32. Zero-sized fields like PhantomData add 0 bytes.',
    },
  ];

  let at = $state(0);
  const now = $derived(layouts[at]);
</script>

<div class="board">
  <p>Choose a representation to inspect its real <code>size_of</code>, <code>align_of</code>, and <code>offset_of!</code> layout (<code>rustc 1.100.1</code>):</p>

  <div class="row" role="group" aria-label="Struct representation">
    {#each layouts as item, i}
      <button type="button" class="mono" aria-pressed={at === i} onclick={() => (at = i)}>{item.name}</button>
    {/each}
  </div>

  <div class="stats" aria-live="polite">
    <span>size_of: <b class="mono">{now.size} B</b></span>
    <span>align_of: <b class="mono">{now.align} B</b></span>
    <span>padding: <b class="mono">{now.padding} B</b></span>
    <span>offset_of!: <b class="mono">{now.offsets}</b></span>
  </div>

  <div
    class="bytes"
    role="img"
    aria-label="{now.name}: {now.size} bytes total, alignment {now.align}, {now.padding} padding bytes, offsets {now.offsets}"
  >
    {#each now.cells as cell}
      <div class="slot" class:paper={cell.kind !== 'pad'} class:pad={cell.kind === 'pad'} data-kind={cell.kind}>
        <span class="idx mono">{cell.index}</span>
        <span class="lbl mono">{cell.label}</span>
      </div>
    {/each}
  </div>

  <ul class="key">
    <li><span class="swatch paper-sw"></span>Field byte (in memory)</li>
    <li><span class="swatch pad-sw"></span>Padding byte (unused)</li>
  </ul>

  <pre class="code">{now.code}</pre>
  <p class="say" aria-live="polite">{now.say}</p>
</div>

<style>
  .stats {
    display: flex;
    flex-wrap: wrap;
    gap: 0.45rem 1.25rem;
    font-size: 0.94rem;
    color: var(--soft);
  }
  .stats b { color: var(--ink); }
  .bytes {
    display: grid;
    grid-template-columns: repeat(12, minmax(0, 1fr));
    gap: 4px;
  }
  .slot {
    border-radius: 4px;
    padding: 0.3rem 0.15rem;
    display: grid;
    justify-items: center;
    gap: 0.15rem;
    min-width: 0;
  }
  .slot.paper {
    border-top: 4px solid var(--good);
  }
  .slot.paper[data-kind='a'] { border-top-color: var(--owner); }
  .slot.paper[data-kind='b'], .slot.paper[data-kind='raw'] { border-top-color: var(--shared); }
  .slot.paper[data-kind='c'] { border-top-color: var(--mut); }
  .slot.pad {
    border: 1.5px dashed var(--line);
    color: var(--soft);
    background: var(--panel);
  }
  .idx { font-size: 0.7rem; opacity: 0.75; }
  .lbl { font-size: 0.82rem; font-weight: 700; }
  .key {
    list-style: none;
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem 1.4rem;
    margin: 0;
    padding: 0;
    color: var(--soft);
    font-size: 0.9rem;
  }
  .key li { margin: 0; display: flex; align-items: center; gap: 0.45rem; }
  .swatch { width: 1rem; height: 1rem; border-radius: 2px; display: inline-block; }
  .paper-sw { background: var(--paper); }
  .pad-sw { border: 1.5px dashed var(--line); background: var(--panel); }
  .code {
    background: var(--panel);
    border: 1px solid var(--line);
    border-radius: var(--radius-s);
    padding: 0.65rem 0.8rem;
    font-size: 0.9rem;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
  }
  @media (max-width: 38rem) {
    .bytes { grid-template-columns: repeat(4, minmax(0, 1fr)); }
  }
</style>
