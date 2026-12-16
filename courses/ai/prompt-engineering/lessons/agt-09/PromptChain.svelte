<script lang="ts">
  type StageId = 'draft' | 'review' | 'refine' | 'fail';

  const stages: {
    id: StageId;
    label: string;
    status: string;
    say: string;
  }[] = [
    {
      id: 'draft',
      label: '1. Draft',
      status: 'Call 1 writes the initial draft from the input',
      say: 'Step 1 asks the first model call to produce a focused draft.',
    },
    {
      id: 'review',
      label: '2. Check',
      status: 'Code or reviewer call checks criteria before continuing',
      say: 'Between calls, a check inspects the intermediate output against your criteria.',
    },
    {
      id: 'refine',
      label: '3. Refine',
      status: 'Call 2 refines the draft using the review notes',
      say: 'Only after the check passes or produces notes does Call 2 refine the final output.',
    },
    {
      id: 'fail',
      label: 'Check fails',
      status: 'Missing required section -> stop or retry Call 1',
      say: 'If the check fails, the chain logs the error and stops or retries Call 1 instead of passing bad data forward.',
    },
  ];

  let active = $state(0);
  const current = $derived(stages[active]);
</script>

<div class="board">
  <div class="row" role="group" aria-label="Prompt chaining steps">
    {#each stages as s, i}
      <button type="button" aria-pressed={active === i} onclick={() => (active = i)}>
        {s.label}
      </button>
    {/each}
  </div>

  <div class="diagram" role="img" aria-label={`Prompt chaining diagram: ${current.label}`}>
    <svg viewBox="0 0 560 130" width="100%" height="auto">
      <rect x="16" y="42" width="74" height="44" rx="6" class="node" />
      <text x="53" y="69" text-anchor="middle" class="lbl">Input</text>
      <line x1="90" y1="64" x2="122" y2="64" class="edge" />

      <rect x="122" y="38" width="96" height="52" rx="6" class:hi={current.id === 'draft'} class="node" />
      <text x="170" y="61" text-anchor="middle" class="lbl">Call 1</text>
      <text x="170" y="79" text-anchor="middle" class="sub">draft</text>
      <line x1="218" y1="64" x2="250" y2="64" class="edge" />

      <rect x="250" y="38" width="84" height="52" rx="6" class:hi={current.id === 'review'} class:err={current.id === 'fail'} class="node" />
      <text x="292" y="61" text-anchor="middle" class="lbl">Check</text>
      <text x="292" y="79" text-anchor="middle" class="sub">{current.id === 'fail' ? 'failed' : 'gate'}</text>
      <line x1="334" y1="64" x2="366" y2="64" class:dashed={current.id === 'fail'} class="edge" />

      <rect x="366" y="38" width="96" height="52" rx="6" class:hi={current.id === 'refine'} class:dim={current.id === 'fail'} class="node" />
      <text x="414" y="61" text-anchor="middle" class="lbl">Call 2</text>
      <text x="414" y="79" text-anchor="middle" class="sub">refine</text>
      <line x1="462" y1="64" x2="492" y2="64" class:dashed={current.id === 'fail'} class="edge" />

      <rect x="492" y="42" width="54" height="44" rx="6" class:dim={current.id === 'fail'} class="node" />
      <text x="519" y="69" text-anchor="middle" class="lbl">Out</text>
    </svg>
  </div>

  <p class="say" aria-live="polite">{current.say}</p>
  <p class="say"><strong>Stage:</strong> {current.status}</p>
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
  .node.err { stroke: var(--ink); stroke-dasharray: 4 3; stroke-width: 2.2; }
  .node.dim { opacity: 0.4; }
  .edge { stroke: var(--soft); stroke-width: 1.5; }
  .edge.dashed { stroke-dasharray: 4 3; opacity: 0.4; }
  .lbl { fill: var(--ink); font-size: 13px; font-weight: 700; font-family: inherit; }
  .sub { fill: var(--soft); font-size: 11px; font-family: var(--code); }
</style>
