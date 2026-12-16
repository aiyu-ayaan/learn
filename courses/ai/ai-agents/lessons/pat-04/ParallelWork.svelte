<script lang="ts">
  type ModeId = 'sectioning' | 'voting' | 'tie';

  const modes: {
    id: ModeId;
    label: string;
    tasks: string[];
    aggregator: string;
    say: string;
  }[] = [
    {
      id: 'sectioning',
      label: 'Sectioning (split)',
      tasks: ['Security check', 'Style check', 'Test coverage'],
      aggregator: 'Merge 3 reports',
      say: 'Sectioning splits one task into independent subtasks that run at the same time, then merges the results.',
    },
    {
      id: 'voting',
      label: 'Voting (3 voters)',
      tasks: ['Vote 1: safe', 'Vote 2: unsafe', 'Vote 3: safe'],
      aggregator: 'Majority: safe (2/3)',
      say: 'Voting runs the same check multiple times and picks the majority answer to raise confidence.',
    },
    {
      id: 'tie',
      label: 'Tie (2 voters)',
      tasks: ['Vote 1: safe', 'Vote 2: unsafe'],
      aggregator: 'Tie: 1 vs 1 (error)',
      say: 'Using an even number of voters can tie. Use an odd count such as 3 or 5 so a majority exists.',
    },
  ];

  let active = $state(0);
  const current = $derived(modes[active]);
</script>

<div class="board">
  <div class="row" role="group" aria-label="Parallel work modes">
    {#each modes as m, i}
      <button type="button" aria-pressed={active === i} onclick={() => (active = i)}>
        {m.label}
      </button>
    {/each}
  </div>

  <div class="diagram" role="img" aria-label={`Parallel work diagram: ${current.label}`}>
    <svg viewBox="0 0 560 150" width="100%" height="auto">
      <rect x="16" y="51" width="84" height="48" rx="6" class="node" />
      <text x="58" y="80" text-anchor="middle" class="lbl">Input</text>

      {#if current.id === 'tie'}
        <line x1="100" y1="65" x2="175" y2="42" class="edge" />
        <line x1="100" y1="85" x2="175" y2="108" class="edge" />

        <rect x="175" y="24" width="160" height="36" rx="5" class="node hi" />
        <text x="255" y="47" text-anchor="middle" class="sub">{current.tasks[0]}</text>

        <rect x="175" y="90" width="160" height="36" rx="5" class="node hi" />
        <text x="255" y="113" text-anchor="middle" class="sub">{current.tasks[1]}</text>

        <line x1="335" y1="42" x2="395" y2="68" class="edge" />
        <line x1="335" y1="108" x2="395" y2="82" class="edge" />
      {:else}
        <line x1="100" y1="60" x2="175" y2="30" class="edge" />
        <line x1="100" y1="75" x2="175" y2="75" class="edge" />
        <line x1="100" y1="90" x2="175" y2="120" class="edge" />

        <rect x="175" y="12" width="160" height="34" rx="5" class="node hi" />
        <text x="255" y="34" text-anchor="middle" class="sub">{current.tasks[0]}</text>

        <rect x="175" y="58" width="160" height="34" rx="5" class="node hi" />
        <text x="255" y="80" text-anchor="middle" class="sub">{current.tasks[1]}</text>

        <rect x="175" y="104" width="160" height="34" rx="5" class="node hi" />
        <text x="255" y="126" text-anchor="middle" class="sub">{current.tasks[2]}</text>

        <line x1="335" y1="30" x2="395" y2="66" class="edge" />
        <line x1="335" y1="75" x2="395" y2="75" class="edge" />
        <line x1="335" y1="120" x2="395" y2="84" class="edge" />
      {/if}

      <rect x="395" y="48" width="148" height="54" rx="6" class:err={current.id === 'tie'} class="node" />
      <text x="469" y="72" text-anchor="middle" class="lbl">Aggregator</text>
      <text x="469" y="90" text-anchor="middle" class="sub">{current.aggregator}</text>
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
  .node.hi { stroke: var(--focus); stroke-width: 2; }
  .node.err { stroke: var(--ink); stroke-dasharray: 4 3; stroke-width: 2; }
  .edge { stroke: var(--soft); stroke-width: 1.5; }
  .lbl { fill: var(--ink); font-size: 13px; font-weight: 700; font-family: inherit; }
  .sub { fill: var(--soft); font-size: 11px; font-family: var(--code); }
</style>
