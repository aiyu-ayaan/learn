<script lang="ts">
  // Annotated real Go 1.22.2 amd64 assembly for sum4 vs sum4BCE (go build -gcflags="-S").
  const variants = [
    {
      name: 'sum4 (4 bounds checks)',
      lines: [
        { code: 'TESTQ  BX, BX', tag: 'check', note: 'check len(s) > 0 for s[0]' },
        { code: 'JLS    101', tag: 'check', note: 'panicIndex if len <= 0' },
        { code: 'CMPQ   BX, $1', tag: 'check', note: 'check len(s) > 1 for s[1]' },
        { code: 'JLS    87', tag: 'check', note: 'panicIndex if len <= 1' },
        { code: 'MOVQ   (AX), DX', tag: 'add', note: 'load s[0]' },
        { code: 'ADDQ   8(AX), DX', tag: 'add', note: 'add s[1]' },
        { code: 'CMPQ   BX, $2', tag: 'check', note: 'check len(s) > 2 for s[2]' },
        { code: 'JLS    74', tag: 'check', note: 'panicIndex if len <= 2' },
        { code: 'ADDQ   16(AX), DX', tag: 'add', note: 'add s[2]' },
        { code: 'CMPQ   BX, $3', tag: 'check', note: 'check len(s) > 3 for s[3]' },
        { code: 'JLS    61', tag: 'check', note: 'panicIndex if len <= 3' },
        { code: 'ADDQ   24(AX), DX', tag: 'add', note: 'add s[3]' },
      ],
      say: 'BX holds len(s) and AX holds the slice data pointer. Because sum4 reads s[0] up to s[3] in order, each index needs its own length check.',
    },
    {
      name: 'sum4BCE (1 bounds check)',
      lines: [
        { code: 'CMPQ   BX, $3', tag: 'check', note: 'one check: len(s) > 3 from _ = s[3]' },
        { code: 'JLS    43', tag: 'check', note: 'panicIndex if len <= 3' },
        { code: 'MOVQ   (AX), CX', tag: 'add', note: 'load s[0] (proven in bounds)' },
        { code: 'ADDQ   8(AX), CX', tag: 'add', note: 'add s[1] (proven in bounds)' },
        { code: 'ADDQ   16(AX), CX', tag: 'add', note: 'add s[2] (proven in bounds)' },
        { code: 'ADDQ   24(AX), CX', tag: 'add', note: 'add s[3] (proven in bounds)' },
      ],
      say: '_ = s[3] proves len(s) >= 4 upfront. The compiler eliminates the other three bounds checks, shrinking the function from 112 bytes to 57 bytes.',
    },
  ];

  let at = $state(0);
  let filter = $state<'all' | 'check' | 'add'>('all');
  const now = $derived(variants[at]);
</script>

<div class="board">
  <div class="row" role="group" aria-label="Function">
    {#each variants as v, i}
      <button type="button" class="mono" aria-pressed={at === i} onclick={() => (at = i)}>
        {v.name}
      </button>
    {/each}
  </div>

  <div class="row" role="group" aria-label="Highlight">
    <button type="button" aria-pressed={filter === 'all'} onclick={() => (filter = 'all')}>All</button>
    <button type="button" aria-pressed={filter === 'check'} onclick={() => (filter = 'check')}>Bounds checks</button>
    <button type="button" aria-pressed={filter === 'add'} onclick={() => (filter = 'add')}>Loads and adds</button>
  </div>

  <div class="asm" aria-live="polite">
    {#each now.lines as line}
      <div class="line mono" class:dim={filter !== 'all' && line.tag !== filter} class:hi={filter !== 'all' && line.tag === filter}>
        <span class="op">{line.code}</span>
        <span class="note">; {line.note}</span>
      </div>
    {/each}
  </div>

  <p class="say" aria-live="polite">{now.say}</p>
</div>

<style>
  .asm { display: grid; gap: 0.25rem; font-size: 0.88rem; }
  .line { display: flex; flex-wrap: wrap; gap: 0.75rem; padding: 0.2rem 0.5rem; border-radius: 4px; }
  .line.dim { opacity: 0.35; }
  .line.hi { background: var(--raised); }
  .op { min-width: 12rem; }
  .note { color: var(--soft); }
</style>
