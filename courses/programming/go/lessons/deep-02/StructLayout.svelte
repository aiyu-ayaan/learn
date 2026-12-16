<script lang="ts">
  // Struct layout simulator measured with Go 1.22.2 (amd64) unsafe.Sizeof / Alignof / Offsetof.
  interface Field {
    name: string;
    type: string;
    bytes: number;
    align: number;
  }

  const presets: { label: string; fields: Field[]; size: number; align: number; say: string }[] = [
    {
      label: 'bool, int64, bool',
      fields: [
        { name: 'a', type: 'bool', bytes: 1, align: 1 },
        { name: 'b', type: 'int64', bytes: 8, align: 8 },
        { name: 'c', type: 'bool', bytes: 1, align: 1 },
      ],
      size: 24,
      align: 8,
      say: 'b needs an 8-byte boundary, so 7 padding bytes sit after a. Another 7 padding bytes sit at the end so an array of this struct keeps every b aligned.',
    },
    {
      label: 'int64, bool, bool',
      fields: [
        { name: 'b', type: 'int64', bytes: 8, align: 8 },
        { name: 'a', type: 'bool', bytes: 1, align: 1 },
        { name: 'c', type: 'bool', bytes: 1, align: 1 },
      ],
      size: 16,
      align: 8,
      say: 'Putting int64 first lets a and c sit side by side at offsets 8 and 9. Only 6 trailing padding bytes remain: 16 bytes total instead of 24.',
    },
    {
      label: 'int32, bool, int64',
      fields: [
        { name: 'x', type: 'int32', bytes: 4, align: 4 },
        { name: 'a', type: 'bool', bytes: 1, align: 1 },
        { name: 'b', type: 'int64', bytes: 8, align: 8 },
      ],
      size: 16,
      align: 8,
      say: 'x takes 4 bytes and a takes 1 byte. Together they need 5 bytes, so only 3 padding bytes are needed before b at offset 8.',
    },
  ];

  let at = $state(0);
  const now = $derived(presets[at]);

  const cells = $derived.by(() => {
    const out: { label: string; kind: 'field' | 'pad' }[] = [];
    let offset = 0;
    for (const f of now.fields) {
      while (offset % f.align !== 0) {
        out.push({ label: 'pad', kind: 'pad' });
        offset += 1;
      }
      for (let i = 0; i < f.bytes; i += 1) {
        out.push({ label: i === 0 ? f.name : '', kind: 'field' });
        offset += 1;
      }
    }
    while (offset < now.size) {
      out.push({ label: 'pad', kind: 'pad' });
      offset += 1;
    }
    return out;
  });
</script>

<div class="board">
  <div class="row" role="group" aria-label="Field order">
    {#each presets as p, i}
      <button type="button" class="mono" aria-pressed={at === i} onclick={() => (at = i)}>
        {p.label}
      </button>
    {/each}
  </div>

  <p class="mono facts" aria-live="polite">
    Sizeof = {now.size} bytes, Alignof = {now.align} bytes (8 bytes per row)
  </p>

  <div class="grid" aria-hidden="true">
    {#each cells as cell, idx}
      <span class:paper={cell.kind === 'field'} class:pad={cell.kind === 'pad'} title="byte {idx}">
        {cell.label}
      </span>
    {/each}
  </div>

  <p class="say" aria-live="polite">{now.say}</p>
</div>

<style>
  .facts { font-size: 1rem; color: var(--soft); }
  .grid { display: grid; grid-template-columns: repeat(8, minmax(2rem, 2.6rem)); gap: 4px; }
  .grid span {
    height: 2.2rem;
    display: grid;
    place-items: center;
    border-radius: 4px;
    font-family: var(--code);
    font-size: 0.85rem;
  }
  .grid span.pad { border: 1.5px dashed var(--line); color: var(--off); font-size: 0.72rem; }
</style>
