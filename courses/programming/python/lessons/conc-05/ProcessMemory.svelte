<script lang="ts">
  const views = [
    {
      label: '1. Send pickled args',
      say: 'The parent process pickles the function name and arguments into bytes and sends them over a pipe to each worker process.',
      pipeText: 'pickle: (add_item, 10) / (add_item, 20)',
      parentItems: 'items = []',
      w1Items: 'items = []',
      w2Items: 'items = []',
      returnArrows: false,
    },
    {
      label: '2. Separate heaps',
      say: 'Each worker runs in its own Python interpreter with its own GIL and heap. Appending to items in a worker never touches the parent.',
      pipeText: 'each process runs on its own CPU core',
      parentItems: 'items = []',
      w1Items: 'items = [10]',
      w2Items: 'items = [20]',
      returnArrows: false,
    },
    {
      label: '3. Return pickled results',
      say: 'Workers pickle their return values (1 and 1) and send those bytes back to the parent process.',
      pipeText: 'pickle back: 1, 1',
      parentItems: 'items = []',
      w1Items: 'returns 1',
      w2Items: 'returns 1',
      returnArrows: true,
    },
  ];
  let step = $state(0);
  const current = $derived(views[step]);
</script>

<div class="board">
  <div class="row">
    {#each views as v, i}
      <button type="button" class="mono" aria-pressed={step === i} onclick={() => (step = i)}>
        {v.label}
      </button>
    {/each}
  </div>

  <svg viewBox="0 0 560 190" width="100%" role="img" aria-label={current.say}>
    <rect x="12" y="16" width="170" height="156" rx="6" class="proc" />
    <text x="24" y="38" class="hdr">Parent process</text>
    <text x="24" y="54" class="sub">Own interpreter + GIL</text>
    <rect x="24" y="68" width="146" height="44" rx="4" class="paper-box" />
    <text x="34" y="94" class="paper-code">{current.parentItems}</text>
    <text x="24" y="138" class="sub">No shared heap</text>

    <line x1="184" y1="62" x2="294" y2="50" class="arrow" />
    <line x1="184" y1="126" x2="294" y2="138" class="arrow" />
    {#if current.returnArrows}
      <polygon points="192,58 184,62 192,66" class="tip" />
      <polygon points="192,122 184,126 192,130" class="tip" />
    {:else}
      <polygon points="286,46 294,50 286,54" class="tip" />
      <polygon points="286,134 294,138 286,142" class="tip" />
    {/if}
    <text x="239" y="96" text-anchor="middle" class="pipe">{current.pipeText}</text>

    <rect x="296" y="14" width="252" height="74" rx="6" class="proc" />
    <text x="308" y="34" class="hdr">Worker 1 (own GIL)</text>
    <rect x="308" y="44" width="228" height="32" rx="4" class="paper-box" />
    <text x="318" y="65" class="paper-code">{current.w1Items}</text>

    <rect x="296" y="102" width="252" height="74" rx="6" class="proc" />
    <text x="308" y="122" class="hdr">Worker 2 (own GIL)</text>
    <rect x="308" y="132" width="228" height="32" rx="4" class="paper-box" />
    <text x="318" y="153" class="paper-code">{current.w2Items}</text>
  </svg>

  <p class="say" aria-live="polite">{current.say}</p>
</div>

<style>
  svg { max-width: 560px; display: block; }
  .proc { fill: var(--panel); stroke: var(--line); stroke-width: 1.5; }
  .hdr { fill: var(--ink); font-size: 12px; font-weight: 700; font-family: var(--sans); }
  .sub { fill: var(--soft); font-size: 11px; font-family: var(--sans); }
  .pipe { fill: var(--soft); font-size: 11px; font-family: var(--code); }
  .arrow { stroke: var(--ink); stroke-width: 1.5; }
  .tip { fill: var(--ink); }
  .paper-box { fill: var(--paper); }
  .paper-code { fill: var(--paper-ink); font-family: var(--code); font-size: 13px; font-weight: 700; }
</style>
