<script lang="ts">
  type ModeId = 'plain' | 'retrieval' | 'tools' | 'memory';

  const modes: {
    id: ModeId;
    label: string;
    adds: string;
    example: string;
    say: string;
  }[] = [
    {
      id: 'plain',
      label: 'Plain model',
      adds: 'Prompt only',
      example: 'Knows only what is in its weights and the prompt.',
      say: 'Without augmentations, the model cannot read live files, run commands, or recall past runs.',
    },
    {
      id: 'retrieval',
      label: '+ Retrieval',
      adds: 'Search queries -> relevant chunks',
      example: 'Fetches matching docs or code snippets before answering.',
      say: 'Retrieval lets the model generate search queries and pull current facts into its context.',
    },
    {
      id: 'tools',
      label: '+ Tools',
      adds: 'Function calls -> real results',
      example: 'Calls read_issues() or runs tests to get ground truth.',
      say: 'Tools let the model act on the world and read back real outputs instead of guessing.',
    },
    {
      id: 'memory',
      label: '+ Memory',
      adds: 'Read/write notes across turns',
      example: 'Saves and loads decisions or user preferences.',
      say: 'Memory stores facts outside a single prompt so the model can use them in later turns.',
    },
  ];

  let active = $state(0);
  const current = $derived(modes[active]);
</script>

<div class="board">
  <div class="row" role="group" aria-label="Model augmentations">
    {#each modes as m, i}
      <button type="button" aria-pressed={active === i} onclick={() => (active = i)}>
        {m.label}
      </button>
    {/each}
  </div>

  <div class="diagram" role="img" aria-label={`Augmented model diagram: ${current.label}`}>
    <svg viewBox="0 0 560 180" width="100%" height="auto">
      <rect x="20" y="66" width="90" height="48" rx="6" class="node" />
      <text x="65" y="95" text-anchor="middle" class="lbl">Input</text>

      <line x1="110" y1="90" x2="180" y2="90" class="edge" />

      <rect x="180" y="54" width="130" height="72" rx="6" class="node hi" />
      <text x="245" y="85" text-anchor="middle" class="lbl">Model</text>
      <text x="245" y="105" text-anchor="middle" class="sub">weights + context</text>

      <line x1="310" y1="90" x2="365" y2="90" class="edge" />
      <rect x="365" y="66" width="85" height="48" rx="6" class="node" />
      <text x="407" y="95" text-anchor="middle" class="lbl">Output</text>

      <!-- Retrieval -->
      <line x1="210" y1="54" x2="210" y2="38" class:active-edge={current.id === 'retrieval'} class="edge" />
      <rect x="145" y="8" width="115" height="30" rx="5" class:hi={current.id === 'retrieval'} class="node" />
      <text x="202" y="28" text-anchor="middle" class="sub">Retrieval</text>

      <!-- Tools -->
      <line x1="280" y1="54" x2="280" y2="38" class:active-edge={current.id === 'tools'} class="edge" />
      <rect x="270" y="8" width="115" height="30" rx="5" class:hi={current.id === 'tools'} class="node" />
      <text x="327" y="28" text-anchor="middle" class="sub">Tools</text>

      <!-- Memory -->
      <line x1="245" y1="126" x2="245" y2="142" class:active-edge={current.id === 'memory'} class="edge" />
      <rect x="187" y="142" width="116" height="30" rx="5" class:hi={current.id === 'memory'} class="node" />
      <text x="245" y="162" text-anchor="middle" class="sub">Memory</text>
    </svg>
  </div>

  <p class="say" aria-live="polite">{current.say}</p>

  <dl class="details">
    <div><dt>Capability</dt><dd>{current.adds}</dd></div>
    <div><dt>What it does</dt><dd>{current.example}</dd></div>
  </dl>
</div>

<style>
  .diagram {
    background: var(--panel);
    border: 1px solid var(--line);
    border-radius: var(--radius-s);
    padding: 0.75rem;
    margin: 0.75rem 0;
  }
  svg { display: block; width: 100%; height: auto; }
  .node { fill: var(--raised); stroke: var(--line); stroke-width: 1.5; }
  .node.hi { stroke: var(--focus); stroke-width: 2.2; }
  .edge { stroke: var(--soft); stroke-width: 1.5; }
  .active-edge { stroke: var(--focus); stroke-width: 2.2; }
  .lbl { fill: var(--ink); font-size: 13px; font-weight: 700; font-family: inherit; }
  .sub { fill: var(--soft); font-size: 11px; font-family: var(--code); }
  .details {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(13rem, 1fr));
    gap: 0.6rem;
    margin: 0.75rem 0 0;
  }
  .details div {
    background: var(--panel);
    border: 1px solid var(--line);
    border-radius: var(--radius-s);
    padding: 0.55rem 0.7rem;
  }
  dt { font-size: 0.8rem; color: var(--soft); font-weight: 600; }
  dd { margin: 0.2rem 0 0; font-size: 0.92rem; color: var(--ink); }
</style>
