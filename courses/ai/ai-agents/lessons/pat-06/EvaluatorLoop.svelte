<script lang="ts">
  type StageId = 'draft1' | 'critique1' | 'revise2' | 'approved';

  const stages: {
    id: StageId;
    label: string;
    note: string;
    say: string;
  }[] = [
    {
      id: 'draft1',
      label: 'Round 1: Draft',
      note: 'Optimizer writes v1',
      say: 'The optimizer produces a first draft from the prompt.',
    },
    {
      id: 'critique1',
      label: 'Round 1: Critique',
      note: 'Evaluator rejects: "Too vague"',
      say: 'The evaluator checks the draft against the rubric and sends specific feedback back to the optimizer.',
    },
    {
      id: 'revise2',
      label: 'Round 2: Revise',
      note: 'Optimizer writes v2 with feedback',
      say: 'The optimizer rewrites the draft using the critique instead of starting from scratch.',
    },
    {
      id: 'approved',
      label: 'Round 2: Approved',
      note: 'Evaluator accepts -> return v2',
      say: 'Once the evaluator approves—or max rounds is reached—the loop stops and returns the result.',
    },
  ];

  let active = $state(0);
  const current = $derived(stages[active]);
</script>

<div class="board">
  <div class="row" role="group" aria-label="Evaluator and optimizer loop">
    {#each stages as s, i}
      <button type="button" aria-pressed={active === i} onclick={() => (active = i)}>
        {s.label}
      </button>
    {/each}
  </div>

  <div class="diagram" role="img" aria-label={`Evaluator-optimizer diagram: ${current.label}`}>
    <svg viewBox="0 0 560 150" width="100%" height="auto">
      <rect x="16" y="51" width="76" height="48" rx="6" class="node" />
      <text x="54" y="80" text-anchor="middle" class="lbl">Prompt</text>
      <line x1="92" y1="75" x2="134" y2="75" class="edge" />

      <rect x="134" y="43" width="116" height="64" rx="6" class:hi={current.id === 'draft1' || current.id === 'revise2'} class="node" />
      <text x="192" y="70" text-anchor="middle" class="lbl">Optimizer</text>
      <text x="192" y="89" text-anchor="middle" class="sub">writes draft</text>

      <!-- Top forward edge -->
      <path d="M 250 58 L 306 58" class:active-edge={current.id === 'draft1' || current.id === 'revise2'} class="edge" />
      <!-- Bottom feedback edge -->
      <path d="M 306 92 L 250 92" class:active-edge={current.id === 'critique1'} class="edge" />

      <rect x="306" y="43" width="116" height="64" rx="6" class:hi={current.id === 'critique1' || current.id === 'approved'} class="node" />
      <text x="364" y="70" text-anchor="middle" class="lbl">Evaluator</text>
      <text x="364" y="89" text-anchor="middle" class="sub">scores + feedback</text>

      <line x1="422" y1="75" x2="466" y2="75" class:active-edge={current.id === 'approved'} class="edge" />
      <rect x="466" y="51" width="78" height="48" rx="6" class:hi={current.id === 'approved'} class="node" />
      <text x="505" y="80" text-anchor="middle" class="lbl">Output</text>

      <text x="278" y="48" text-anchor="middle" class="sub">draft</text>
      <text x="278" y="110" text-anchor="middle" class="sub">feedback</text>
    </svg>
  </div>

  <p class="say" aria-live="polite">{current.say}</p>
  <p class="say"><strong>State:</strong> {current.note}</p>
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
  .edge { stroke: var(--soft); stroke-width: 1.5; fill: none; }
  .active-edge { stroke: var(--focus); stroke-width: 2.2; }
  .lbl { fill: var(--ink); font-size: 13px; font-weight: 700; font-family: inherit; }
  .sub { fill: var(--soft); font-size: 11px; font-family: var(--code); }
</style>
