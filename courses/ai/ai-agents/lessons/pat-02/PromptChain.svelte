<script lang="ts">
  type StepId = 'draft' | 'gate' | 'translate' | 'fail';

  const steps: {
    id: StepId;
    label: string;
    status: string;
    say: string;
  }[] = [
    {
      id: 'draft',
      label: '1. Draft',
      status: 'LLM 1 writes release notes from commits',
      say: 'Step 1 asks the first model call to do one focused job: write a draft from the commit list.',
    },
    {
      id: 'gate',
      label: '2. Gate check',
      status: 'Code checks that version tag "v2.4" is present',
      say: 'A programmatic gate checks the draft in code before spending tokens on the next model call.',
    },
    {
      id: 'translate',
      label: '3. Translate',
      status: 'LLM 2 translates the verified draft',
      say: 'Only after the gate passes does the second model call translate the draft.',
    },
    {
      id: 'fail',
      label: 'Gate fails',
      status: 'Missing "v2.4" -> chain stops early',
      say: 'If the gate fails, the chain stops with an error instead of translating a broken draft.',
    },
  ];

  let active = $state(0);
  const current = $derived(steps[active]);
</script>

<div class="board">
  <div class="row" role="group" aria-label="Prompt chaining stages">
    {#each steps as s, i}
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
      <text x="170" y="61" text-anchor="middle" class="lbl">LLM 1</text>
      <text x="170" y="79" text-anchor="middle" class="sub">draft</text>
      <line x1="218" y1="64" x2="250" y2="64" class="edge" />

      <rect x="250" y="38" width="84" height="52" rx="6" class:hi={current.id === 'gate'} class:err={current.id === 'fail'} class="node" />
      <text x="292" y="61" text-anchor="middle" class="lbl">Gate</text>
      <text x="292" y="79" text-anchor="middle" class="sub">{current.id === 'fail' ? 'failed' : 'check'}</text>
      <line x1="334" y1="64" x2="366" y2="64" class:dashed={current.id === 'fail'} class="edge" />

      <rect x="366" y="38" width="96" height="52" rx="6" class:hi={current.id === 'translate'} class:dim={current.id === 'fail'} class="node" />
      <text x="414" y="61" text-anchor="middle" class="lbl">LLM 2</text>
      <text x="414" y="79" text-anchor="middle" class="sub">translate</text>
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
