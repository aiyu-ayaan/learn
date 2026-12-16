<script lang="ts">
  type PhaseId = 'plan' | 'work' | 'synth';

  const phases: {
    id: PhaseId;
    label: string;
    say: string;
  }[] = [
    {
      id: 'plan',
      label: '1. Plan subtasks',
      say: 'The orchestrator inspects the input and decides which files need changes—this list is not known ahead of time.',
    },
    {
      id: 'work',
      label: '2. Run workers',
      say: 'Each worker receives one disjoint file or subtask and returns its edit.',
    },
    {
      id: 'synth',
      label: '3. Synthesize',
      say: 'The orchestrator combines the worker results into one coherent answer or patch.',
    },
  ];

  let active = $state(0);
  const current = $derived(phases[active]);
</script>

<div class="board">
  <div class="row" role="group" aria-label="Orchestrator and workers phases">
    {#each phases as p, i}
      <button type="button" aria-pressed={active === i} onclick={() => (active = i)}>
        {p.label}
      </button>
    {/each}
  </div>

  <div class="diagram" role="img" aria-label={`Orchestrator and workers: ${current.label}`}>
    <svg viewBox="0 0 560 150" width="100%" height="auto">
      <rect x="16" y="51" width="76" height="48" rx="6" class="node" />
      <text x="54" y="80" text-anchor="middle" class="lbl">Task</text>
      <line x1="92" y1="75" x2="124" y2="75" class="edge" />

      <rect x="124" y="43" width="112" height="64" rx="6" class:hi={current.id === 'plan'} class="node" />
      <text x="180" y="70" text-anchor="middle" class="lbl">Orchestrator</text>
      <text x="180" y="89" text-anchor="middle" class="sub">split + assign</text>

      <line x1="236" y1="58" x2="284" y2="30" class="edge" />
      <line x1="236" y1="75" x2="284" y2="75" class="edge" />
      <line x1="236" y1="92" x2="284" y2="120" class="edge" />

      <rect x="284" y="12" width="120" height="34" rx="5" class:hi={current.id === 'work'} class="node" />
      <text x="344" y="34" text-anchor="middle" class="sub">Worker: auth.ts</text>

      <rect x="284" y="58" width="120" height="34" rx="5" class:hi={current.id === 'work'} class="node" />
      <text x="344" y="80" text-anchor="middle" class="sub">Worker: api.ts</text>

      <rect x="284" y="104" width="120" height="34" rx="5" class:hi={current.id === 'work'} class="node" />
      <text x="344" y="126" text-anchor="middle" class="sub">Worker: test.ts</text>

      <line x1="404" y1="30" x2="444" y2="66" class="edge" />
      <line x1="404" y1="75" x2="444" y2="75" class="edge" />
      <line x1="404" y1="120" x2="444" y2="84" class="edge" />

      <rect x="444" y="48" width="100" height="54" rx="6" class:hi={current.id === 'synth'} class="node" />
      <text x="494" y="72" text-anchor="middle" class="lbl">Synthesize</text>
      <text x="494" y="90" text-anchor="middle" class="sub">final result</text>
    </svg>
  </div>

  <p class="say" aria-live="polite">{current.say}</p>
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
  .lbl { fill: var(--ink); font-size: 13px; font-weight: 700; font-family: inherit; }
  .sub { fill: var(--soft); font-size: 11px; font-family: var(--code); }
</style>
