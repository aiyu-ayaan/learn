<script lang="ts">
  const modes = [
    {
      label: '1. Pure Python loop',
      say: 'Each iteration runs bytecode, unboxes int objects, adds, and allocates a new int object on the heap.',
      pythonCost: 'High (per-element boxing)',
      boundaryCost: 'None',
      nativeWork: 'None',
      verdict: 'Slowest for tight numeric loops',
    },
    {
      label: '2. ctypes (per-item call)',
      say: 'Calling a C function once per item pays the Python-to-C marshalling cost on every single element.',
      pythonCost: 'Loop in Python',
      boundaryCost: 'Paid N times',
      nativeWork: 'Tiny C call',
      verdict: 'Often slower than pure Python',
    },
    {
      label: '3. ctypes (bulk buffer)',
      say: 'Passing a whole array or buffer once lets C loop over millions of raw values without touching PyObject.',
      pythonCost: 'Setup once',
      boundaryCost: 'Paid once',
      nativeWork: 'Tight C loop on raw bytes',
      verdict: 'Fast: boundary cost amortized',
    },
    {
      label: '4. C extension module',
      say: 'A compiled C extension (such as math or NumPy) works directly with PyObject* and C buffers from Python.',
      pythonCost: 'Import + call',
      boundaryCost: 'Minimal',
      nativeWork: 'Direct C API + native loop',
      verdict: 'Best when packaging native speed',
    },
  ];

  let at = $state(0);
  const current = $derived(modes[at]);
</script>

<div class="board">
  <div class="row">
    {#each modes as m, i}
      <button type="button" class="mono" aria-pressed={at === i} onclick={() => (at = i)}>
        {m.label}
      </button>
    {/each}
  </div>

  <svg viewBox="0 0 560 155" width="100%" role="img" aria-label={current.say}>
    <rect x="16" y="20" width="160" height="72" rx="5" class="box" />
    <text x="28" y="42" class="hdr">Python side</text>
    <text x="28" y="65" class="code">{current.pythonCost}</text>

    <line x1="176" y1="56" x2="212" y2="56" class="arrow" />
    <polygon points="212,52 220,56 212,60" class="tip" />

    <rect x="222" y="20" width="136" height="72" rx="5" class="box" />
    <text x="234" y="42" class="hdr">FFI boundary</text>
    <text x="234" y="65" class="code">{current.boundaryCost}</text>

    <line x1="358" y1="56" x2="394" y2="56" class="arrow" />
    <polygon points="394,52 402,56 394,60" class="tip" />

    <rect x="404" y="20" width="142" height="72" rx="5" class="paper-box" />
    <text x="416" y="42" class="hdr-dark">Native C side</text>
    <text x="416" y="65" class="paper-code">{current.nativeWork}</text>

    <rect x="16" y="108" width="530" height="34" rx="4" class="box" />
    <text x="28" y="130" class="code">Result: {current.verdict}</text>
  </svg>

  <p class="say" aria-live="polite">{current.say}</p>
</div>

<style>
  svg { max-width: 560px; display: block; }
  .hdr { fill: var(--soft); font-size: 11px; font-family: var(--sans); }
  .hdr-dark { fill: var(--paper-ink); font-size: 11px; font-family: var(--sans); opacity: 0.75; }
  .box { fill: var(--panel); stroke: var(--line); stroke-width: 1.5; }
  .code { fill: var(--ink); font-family: var(--code); font-size: 11px; }
  .arrow { stroke: var(--ink); stroke-width: 1.5; }
  .tip { fill: var(--ink); }
  .paper-box { fill: var(--paper); }
  .paper-code { fill: var(--paper-ink); font-family: var(--code); font-size: 10.5px; font-weight: 700; }
</style>
