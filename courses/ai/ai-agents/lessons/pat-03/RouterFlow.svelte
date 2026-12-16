<script lang="ts">
  type RouteId = 'billing' | 'code' | 'outage' | 'unknown';

  const routes: {
    id: RouteId;
    label: string;
    sample: string;
    target: string;
    say: string;
  }[] = [
    {
      id: 'billing',
      label: 'Billing',
      sample: '"Refund invoice #402"',
      target: 'Fast model + refund policy prompt',
      say: 'Routine billing tickets go to a fast model with refund rules, saving cost and latency.',
    },
    {
      id: 'code',
      label: 'Code bug',
      sample: '"Null pointer in parser.py"',
      target: 'Reasoning model + repo tools',
      say: 'Technical bugs route to a stronger reasoning model with code search tools.',
    },
    {
      id: 'outage',
      label: 'Outage',
      sample: '"503 errors on /checkout"',
      target: 'On-call runbook + alert handler',
      say: 'Urgent outage reports skip general chat and trigger the incident runbook.',
    },
    {
      id: 'unknown',
      label: 'Unknown',
      sample: '"Feedback about dark mode"',
      target: 'Default fallback handler',
      say: 'A safe router always defines a fallback handler so unexpected labels never crash.',
    },
  ];

  let active = $state(0);
  const current = $derived(routes[active]);
</script>

<div class="board">
  <div class="row" role="group" aria-label="Incoming inputs">
    {#each routes as r, i}
      <button type="button" aria-pressed={active === i} onclick={() => (active = i)}>
        {r.label}
      </button>
    {/each}
  </div>

  <div class="diagram" role="img" aria-label={`Routing diagram: ${current.label}`}>
    <svg viewBox="0 0 560 160" width="100%" height="auto">
      <rect x="16" y="56" width="84" height="48" rx="6" class="node" />
      <text x="58" y="85" text-anchor="middle" class="lbl">Input</text>
      <line x1="100" y1="80" x2="150" y2="80" class="edge" />

      <rect x="150" y="50" width="110" height="60" rx="6" class="node hi" />
      <text x="205" y="76" text-anchor="middle" class="lbl">Router</text>
      <text x="205" y="95" text-anchor="middle" class="sub">classify</text>

      <line x1="260" y1="62" x2="340" y2="28" class:active-edge={current.id === 'billing'} class="edge" />
      <line x1="260" y1="74" x2="340" y2="64" class:active-edge={current.id === 'code'} class="edge" />
      <line x1="260" y1="86" x2="340" y2="100" class:active-edge={current.id === 'outage'} class="edge" />
      <line x1="260" y1="98" x2="340" y2="136" class:active-edge={current.id === 'unknown'} class="edge" />

      <rect x="340" y="10" width="195" height="30" rx="5" class:hi={current.id === 'billing'} class="node" />
      <text x="437" y="30" text-anchor="middle" class="sub">Billing handler</text>

      <rect x="340" y="47" width="195" height="30" rx="5" class:hi={current.id === 'code'} class="node" />
      <text x="437" y="67" text-anchor="middle" class="sub">Code handler</text>

      <rect x="340" y="84" width="195" height="30" rx="5" class:hi={current.id === 'outage'} class="node" />
      <text x="437" y="104" text-anchor="middle" class="sub">Outage handler</text>

      <rect x="340" y="121" width="195" height="30" rx="5" class:hi={current.id === 'unknown'} class="node" />
      <text x="437" y="141" text-anchor="middle" class="sub">Fallback handler</text>
    </svg>
  </div>

  <p class="say" aria-live="polite">{current.say}</p>
  <dl class="details">
    <div><dt>Input</dt><dd>{current.sample}</dd></div>
    <div><dt>Selected handler</dt><dd>{current.target}</dd></div>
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
  .edge { stroke: var(--soft); stroke-width: 1.5; opacity: 0.45; }
  .active-edge { stroke: var(--focus); stroke-width: 2.2; opacity: 1; }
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
