<script lang="ts">
  // Results from real runs with go1.22.2 linux/amd64.
  interface Sample {
    label: string;
    source: string;
    input: string;
    byteRev: string;
    byteValid: boolean;
    byteDoubleOk: boolean;
    runeRev: string;
    runeValid: boolean;
    runeDoubleOk: boolean;
    note: string;
  }

  const samples: Sample[] = [
    {
      label: '"Hello, world"',
      source: 'seed#0',
      input: '"Hello, world"',
      byteRev: '"dlrow ,olleH"',
      byteValid: true,
      byteDoubleOk: true,
      runeRev: '"dlrow ,olleH"',
      runeValid: true,
      runeDoubleOk: true,
      note: 'ASCII characters are 1 byte each, so byte-wise and rune-wise give the same result.',
    },
    {
      label: '"!12345"',
      source: 'seed#2',
      input: '"!12345"',
      byteRev: '"54321!"',
      byteValid: true,
      byteDoubleOk: true,
      runeRev: '"54321!"',
      runeValid: true,
      runeDoubleOk: true,
      note: 'All seeds in the initial corpus pass. Unit tests stop here.',
    },
    {
      label: '"ލ" (2-byte UTF-8)',
      source: 'mutated (ef340164e760b52d)',
      input: '"\\xde\\x8d"',
      byteRev: '"\\x8d\\xde"',
      byteValid: false,
      byteDoubleOk: true,
      runeRev: '"\\xde\\x8d"',
      runeValid: true,
      runeDoubleOk: true,
      note: 'The fuzzer mutated a seed into a 2-byte UTF-8 rune. Reversing its bytes splits the rune and produces invalid UTF-8.',
    },
    {
      label: '"\\xff" (invalid UTF-8)',
      source: 'mutated',
      input: '"\\xff"',
      byteRev: '"\\xff"',
      byteValid: false,
      byteDoubleOk: true,
      runeRev: '"\\xff"',
      runeValid: false,
      runeDoubleOk: true,
      note: 'When the input itself is invalid UTF-8, returning it unchanged keeps orig == Reverse(Reverse(orig)) true.',
    },
  ];

  let at = $state(0);
  let mode = $state<'bytes' | 'runes'>('bytes');

  const cur = $derived(samples[at]);
  const rev = $derived(mode === 'bytes' ? cur.byteRev : cur.runeRev);
  const valid = $derived(mode === 'bytes' ? cur.byteValid : cur.runeValid);
  const inputIsValidUtf8 = $derived(at !== 3);
  const passed = $derived((!inputIsValidUtf8 || valid) && (mode === 'bytes' ? cur.byteDoubleOk : cur.runeDoubleOk));
</script>

<div class="board">
  <div class="row" role="group" aria-label="Implementation">
    <button type="button" class="mono" aria-pressed={mode === 'bytes'} onclick={() => (mode = 'bytes')}>
      []byte(s) (buggy)
    </button>
    <button type="button" class="mono" aria-pressed={mode === 'runes'} onclick={() => (mode = 'runes')}>
      []rune(s) (fixed)
    </button>
  </div>

  <div class="row" role="group" aria-label="Fuzz inputs">
    {#each samples as s, i}
      <button type="button" class="mono" aria-pressed={at === i} onclick={() => (at = i)}>
        {s.label}
      </button>
    {/each}
  </div>

  <div class="grid" aria-live="polite">
    <div class="card">
      <span class="k">Source</span>
      <span class="mono">{cur.source}</span>
    </div>
    <div class="card">
      <span class="k">Input</span>
      <span class="mono paper val">{cur.input}</span>
    </div>
    <div class="card">
      <span class="k">Reverse(orig)</span>
      <span class="mono paper val">{rev}</span>
    </div>
    <div class="card">
      <span class="k">Result</span>
      <span class="mono" class:good={passed} class:bad={!passed}>
        {passed ? 'PASS' : 'FAIL — saved to testdata/fuzz/FuzzReverse/'}
      </span>
    </div>
  </div>

  <p class="say" aria-live="polite">{cur.note}</p>
</div>

<style>
  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(12rem, 1fr));
    gap: 0.75rem;
  }
  .card {
    background: var(--panel);
    padding: 0.75rem;
    border-radius: var(--radius-s);
    display: grid;
    gap: 0.35rem;
    align-content: start;
  }
  .k {
    color: var(--soft);
    font-size: 0.85rem;
  }
  .val {
    padding: 0.2rem 0.45rem;
    border-radius: 4px;
    display: inline-block;
    width: fit-content;
  }
  .good {
    color: var(--good);
    font-weight: 700;
  }
  .bad {
    color: var(--mut-on-mat);
    font-weight: 700;
  }
</style>
