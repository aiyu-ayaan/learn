<script lang="ts">
  // Layout offsets and sizes measured with Go 1.22.2 on linux/amd64 using unsafe.Sizeof and unsafe.Offsetof.
  interface Cell {
    kind: 'field' | 'pad';
    label: string;
  }
  interface Order {
    name: string;
    code: string;
    size: number;
    offsets: string;
    say: string;
    cells: Cell[];
  }

  const field = (label: string, n: number): Cell[] => Array.from({ length: n }, () => ({ kind: 'field', label }));
  const pad = (n: number): Cell[] => Array.from({ length: n }, () => ({ kind: 'pad', label: '' }));

  const orders: Order[] = [
    {
      name: 'bool, int64, bool',
      code: 'type Bad struct {\n\tA bool\n\tB int64\n\tC bool\n}',
      size: 24,
      offsets: 'A at 0, B at 8, C at 16',
      say: 'B needs an address divisible by 8, so Go inserts 7 padding bytes after A. The struct also pads to a multiple of 8 at the end, giving 24 bytes total.',
      cells: [...field('A', 1), ...pad(7), ...field('B', 8), ...field('C', 1), ...pad(7)],
    },
    {
      name: 'int64, bool, bool',
      code: 'type Good struct {\n\tB int64\n\tA bool\n\tC bool\n}',
      size: 16,
      offsets: 'B at 0, A at 8, C at 9',
      say: 'Putting the 8-byte int64 first lets A and C sit side by side at bytes 8 and 9. Only 6 trailing padding bytes remain, so the struct shrinks to 16 bytes.',
      cells: [...field('B', 8), ...field('A', 1), ...field('C', 1), ...pad(6)],
    },
    {
      name: 'bool, bool, int64',
      code: 'type Pack struct {\n\tA bool\n\tC bool\n\tB int64\n}',
      size: 16,
      offsets: 'A at 0, C at 1, B at 8',
      say: 'Grouping the two 1-byte bools together leaves 6 padding bytes before B, and none after B. Total size is still 16 bytes.',
      cells: [...field('A', 1), ...field('C', 1), ...pad(6), ...field('B', 8)],
    },
  ];

  let at = $state(0);
  const now = $derived(orders[at]);
</script>

<div class="board">
  <div class="row" role="group" aria-label="Field order">
    {#each orders as o, i}
      <button type="button" class="mono" aria-pressed={at === i} onclick={() => (at = i)}>{o.name}</button>
    {/each}
  </div>

  <pre class="mono">{now.code}</pre>

  <p class="mono facts" aria-live="polite">Size: {now.size} bytes ({now.offsets})</p>

  <div class="grid" aria-hidden="true">
    {#each now.cells as cell, i}
      <span class:paper={cell.kind === 'field'} class:pad={cell.kind === 'pad'}>
        {cell.kind === 'field' ? cell.label : '·'}
      </span>
    {/each}
  </div>

  <p class="say" aria-live="polite">{now.say}</p>
</div>

<style>
  .facts { font-size: 1rem; }
  .grid {
    display: grid;
    grid-template-columns: repeat(8, 2.1rem);
    gap: 3px;
  }
  .grid span {
    height: 2.1rem;
    display: grid;
    place-items: center;
    font-family: var(--code);
    font-size: 0.8rem;
  }
  .grid span.paper {
    border: 1.5px solid var(--paper);
  }
  .grid span.pad {
    border: 1.5px dashed var(--line);
    color: var(--soft);
  }
</style>
