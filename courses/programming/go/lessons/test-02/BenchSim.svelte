<script lang="ts">
  // Results from real runs with go1.22.2 linux/amd64.
  interface Impl {
    id: string;
    label: string;
    code: string;
    iters: number;
    nsPerOp: number;
    bytesPerOp: number;
    allocsPerOp: number;
    say: string;
  }

  const impls: Impl[] = [
    {
      id: 'plus',
      label: 's += "a"',
      code: 's := ""\nfor i := 0; i < 100; i++ {\n\ts += "a"\n}',
      iters: 327094,
      nsPerOp: 3798,
      bytesPerOp: 5664,
      allocsPerOp: 99,
      say: 'Each += makes a new string and copies the old bytes. 99 allocations per call, 5664 bytes total.',
    },
    {
      id: 'builder',
      label: 'strings.Builder',
      code: 'var b strings.Builder\nfor i := 0; i < 100; i++ {\n\tb.WriteByte(\'a\')\n}\nreturn b.String()',
      iters: 4585272,
      nsPerOp: 263.9,
      bytesPerOp: 248,
      allocsPerOp: 5,
      say: 'strings.Builder grows its buffer in steps instead of on every byte. Allocations drop from 99 to 5.',
    },
    {
      id: 'grow',
      label: 'Builder + Grow(100)',
      code: 'var b strings.Builder\nb.Grow(100)\nfor i := 0; i < 100; i++ {\n\tb.WriteByte(\'a\')\n}\nreturn b.String()',
      iters: 7145092,
      nsPerOp: 179.4,
      bytesPerOp: 112,
      allocsPerOp: 1,
      say: 'Grow(100) reserves the buffer up front. Only 1 allocation per call, and 21x faster than +=.',
    },
  ];

  let selected = $state(0);
  let showMem = $state(true);

  const cur = $derived(impls[selected]);
  const maxNs = 3798;
  const maxAllocs = 99;
</script>

<div class="board">
  <div class="row" role="group" aria-label="Implementation">
    {#each impls as impl, i}
      <button type="button" class="mono" aria-pressed={selected === i} onclick={() => (selected = i)}>
        {impl.label}
      </button>
    {/each}
    <button type="button" class="mono" aria-pressed={showMem} onclick={() => (showMem = !showMem)}>
      -benchmem: {showMem ? 'on' : 'off'}
    </button>
  </div>

  <pre class="code">{cur.code}</pre>

  <div class="metrics" aria-live="polite">
    <div class="metric">
      <span class="label">Time per op</span>
      <div class="bar-track">
        <div class="bar paper" style:width="{Math.max(4, (cur.nsPerOp / maxNs) * 100)}%"></div>
      </div>
      <span class="mono val">{cur.nsPerOp} ns/op</span>
    </div>

    {#if showMem}
      <div class="metric">
        <span class="label">Allocs per op</span>
        <div class="bar-track">
          <div class="bar paper" style:width="{Math.max(2, (cur.allocsPerOp / maxAllocs) * 100)}%"></div>
        </div>
        <span class="mono val">{cur.allocsPerOp} allocs/op ({cur.bytesPerOp} B/op)</span>
      </div>
    {/if}
  </div>

  <p class="mono cmd" aria-live="polite">
    $ go test -bench=.{showMem ? ' -benchmem' : ''}
    {'\n'}{cur.iters} iterations{'\t'}{cur.nsPerOp} ns/op{showMem ? `\t${cur.bytesPerOp} B/op\t${cur.allocsPerOp} allocs/op` : ''}
  </p>

  <p class="say" aria-live="polite">{cur.say}</p>
</div>

<style>
  .code {
    background: var(--page);
    padding: 0.85rem 1rem;
    border-radius: var(--radius-s);
    border: 1px solid var(--line);
    line-height: 1.5;
  }
  .metrics {
    display: grid;
    gap: 0.75rem;
  }
  .metric {
    display: grid;
    grid-template-columns: 7.5rem 1fr auto;
    gap: 0.75rem;
    align-items: center;
  }
  @media (max-width: 520px) {
    .metric {
      grid-template-columns: 1fr;
      gap: 0.3rem;
    }
  }
  .label {
    color: var(--soft);
    font-size: 0.9rem;
  }
  .bar-track {
    height: 1.1rem;
    background: var(--panel);
    border-radius: 4px;
    overflow: hidden;
  }
  .bar {
    height: 100%;
    border-radius: 4px;
    transition: width 0.2s ease;
  }
  .val {
    font-size: 0.9rem;
  }
  .cmd {
    background: var(--panel);
    padding: 0.75rem 1rem;
    border-radius: var(--radius-s);
    white-space: pre-wrap;
    font-size: 0.9rem;
    color: var(--soft);
  }
</style>
