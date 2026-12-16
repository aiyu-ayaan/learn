<script lang="ts">
  type PatternId = 'single' | 'orchestrator' | 'boost' | 'swarm' | 'workflow';

  const patterns: {
    id: PatternId;
    label: string;
    shape: string;
    bestFor: string;
    quota: string;
    availability: string;
    say: string;
  }[] = [
    {
      id: 'single',
      label: 'Single thread',
      shape: '1 chat · 1 model',
      bestFor: 'Small, bounded tasks such as editing a doc or fixing a typo.',
      quota: 'Lightest; scales with reasoning depth.',
      availability: 'All plans · App, CLI, IDE extensions',
      say: 'One assistant reads, plans, edits, and checks step by step in a single conversation.',
    },
    {
      id: 'orchestrator',
      label: 'Orchestrator',
      shape: '1 chat · planner + executor',
      bestFor: 'Connected changes spanning several files in one conversation.',
      quota: 'Faster and uses less quota than running a top planner model alone.',
      availability: 'Eligible Pro, Ultra, Enterprise · App, CLI',
      say: 'A planner model explores and writes the plan, then hands edits and tests to a faster executor inside the same reply.',
    },
    {
      id: 'boost',
      label: '/boost',
      shape: 'Iterative challenge rounds',
      bestFor: 'One tough, tangled problem such as a race condition or tricky bug.',
      quota: 'Slower; higher usage across challenge and verification rounds.',
      availability: 'Paid plans · App, CLI, IDE extensions',
      say: 'Specialist helpers take turns building a fix, trying to break it, and re-running tests before a final spot-check.',
    },
    {
      id: 'swarm',
      label: '/swarm',
      shape: 'Parallel peers + board',
      bestFor: 'Separate pieces across files or packages where helpers need to coordinate.',
      quota: 'Faster overall; every worker is its own agent, while idle helpers wait for free.',
      availability: 'All plans (Preview) · App, CLI, Remote Agents',
      say: 'A coordinator splits work across named workers that post updates on one shared board, with a @verifier checking diffs.',
    },
    {
      id: 'workflow',
      label: '/run-workflow',
      shape: 'Python script · phases',
      bestFor: 'Repeatable checks or staged steps across many items without peer chat.',
      quota: 'Fast batch runs; can assign lighter models such as flash per step.',
      availability: 'All plans · App, CLI, Python SDK',
      say: 'Antigravity generates a Python script that runs agents in parallel() or pipeline() and returns structured JSON results.',
    },
  ];

  let active = $state(0);
  const current = $derived(patterns[active]);
</script>

<div class="board">
  <div class="row" role="group" aria-label="Agent patterns">
    {#each patterns as p, i}
      <button type="button" aria-pressed={active === i} onclick={() => (active = i)}>
        {p.label}
      </button>
    {/each}
  </div>

  <div class="diagram" role="img" aria-label={`${current.label}: ${current.shape}`}>
    <svg viewBox="0 0 560 150" width="100%" height="auto">
      {#if current.id === 'single'}
        <rect x="30" y="50" width="110" height="46" rx="6" class="node" />
        <text x="85" y="78" text-anchor="middle" class="lbl">Prompt</text>
        <line x1="140" y1="73" x2="210" y2="73" class="edge" />
        <rect x="210" y="42" width="140" height="62" rx="6" class="node hi" />
        <text x="280" y="68" text-anchor="middle" class="lbl">1 Model</text>
        <text x="280" y="88" text-anchor="middle" class="sub">read → edit → check</text>
        <line x1="350" y1="73" x2="420" y2="73" class="edge" />
        <rect x="420" y="50" width="110" height="46" rx="6" class="node" />
        <text x="475" y="78" text-anchor="middle" class="lbl">Result</text>
      {:else if current.id === 'orchestrator'}
        <rect x="30" y="50" width="90" height="46" rx="6" class="node" />
        <text x="75" y="78" text-anchor="middle" class="lbl">1 Chat</text>
        <line x1="120" y1="73" x2="175" y2="73" class="edge" />
        <rect x="175" y="24" width="150" height="44" rx="6" class="node hi" />
        <text x="250" y="51" text-anchor="middle" class="lbl">Planner (Neon/Carbon)</text>
        <rect x="175" y="86" width="150" height="44" rx="6" class="node" />
        <text x="250" y="113" text-anchor="middle" class="lbl">Executor (Hydrogen)</text>
        <line x1="250" y1="68" x2="250" y2="86" class="edge" />
        <line x1="325" y1="46" x2="430" y2="73" class="edge" />
        <rect x="430" y="50" width="100" height="46" rx="6" class="node" />
        <text x="480" y="78" text-anchor="middle" class="lbl">Reply</text>
      {:else if current.id === 'boost'}
        <rect x="20" y="50" width="100" height="46" rx="6" class="node" />
        <text x="70" y="78" text-anchor="middle" class="lbl">Orchestrator</text>
        <line x1="120" y1="73" x2="165" y2="73" class="edge" />
        <rect x="165" y="34" width="115" height="78" rx="6" class="node hi" />
        <text x="222" y="64" text-anchor="middle" class="lbl">Worker</text>
        <text x="222" y="84" text-anchor="middle" class="sub">try fix + test</text>
        <line x1="280" y1="58" x2="325" y2="58" class="edge" />
        <line x1="325" y1="88" x2="280" y2="88" class="edge" />
        <rect x="325" y="34" width="115" height="78" rx="6" class="node hi" />
        <text x="382" y="64" text-anchor="middle" class="lbl">Challenger</text>
        <text x="382" y="84" text-anchor="middle" class="sub">probe + break</text>
        <line x1="440" y1="73" x2="475" y2="73" class="edge" />
        <rect x="475" y="50" width="70" height="46" rx="6" class="node" />
        <text x="510" y="78" text-anchor="middle" class="lbl">Check</text>
      {:else if current.id === 'swarm'}
        <rect x="25" y="50" width="105" height="46" rx="6" class="node" />
        <text x="77" y="78" text-anchor="middle" class="lbl">Coordinator</text>
        <line x1="130" y1="73" x2="175" y2="73" class="edge" />
        <rect x="175" y="20" width="110" height="110" rx="6" class="node hi" />
        <text x="230" y="68" text-anchor="middle" class="lbl">Shared</text>
        <text x="230" y="88" text-anchor="middle" class="lbl">Board</text>
        <line x1="285" y1="36" x2="335" y2="36" class="edge" />
        <line x1="285" y1="75" x2="335" y2="75" class="edge" />
        <line x1="285" y1="114" x2="335" y2="114" class="edge" />
        <rect x="335" y="18" width="95" height="32" rx="5" class="node" />
        <text x="382" y="39" text-anchor="middle" class="sub">@worker-1</text>
        <rect x="335" y="58" width="95" height="32" rx="5" class="node" />
        <text x="382" y="79" text-anchor="middle" class="sub">@worker-2</text>
        <rect x="335" y="98" width="95" height="32" rx="5" class="node hi" />
        <text x="382" y="119" text-anchor="middle" class="sub">@verifier</text>
        <rect x="455" y="50" width="85" height="46" rx="6" class="node" />
        <text x="497" y="78" text-anchor="middle" class="lbl">@monitor</text>
        <line x1="285" y1="90" x2="455" y2="73" class="edge" />
      {:else}
        <rect x="20" y="50" width="110" height="46" rx="6" class="node hi" />
        <text x="75" y="78" text-anchor="middle" class="lbl">Python Script</text>
        <line x1="130" y1="55" x2="185" y2="34" class="edge" />
        <line x1="130" y1="73" x2="185" y2="73" class="edge" />
        <line x1="130" y1="91" x2="185" y2="112" class="edge" />
        <rect x="185" y="16" width="115" height="32" rx="5" class="node" />
        <text x="242" y="37" text-anchor="middle" class="sub">agent(item 1)</text>
        <rect x="185" y="57" width="115" height="32" rx="5" class="node" />
        <text x="242" y="78" text-anchor="middle" class="sub">agent(item 2)</text>
        <rect x="185" y="98" width="115" height="32" rx="5" class="node" />
        <text x="242" y="119" text-anchor="middle" class="sub">agent(item 3)</text>
        <line x1="300" y1="34" x2="365" y2="65" class="edge" />
        <line x1="300" y1="73" x2="365" y2="73" class="edge" />
        <line x1="300" y1="112" x2="365" y2="81" class="edge" />
        <rect x="365" y="48" width="170" height="50" rx="6" class="node hi" />
        <text x="450" y="70" text-anchor="middle" class="lbl">JSON Schema</text>
        <text x="450" y="88" text-anchor="middle" class="sub">combined summary</text>
      {/if}
    </svg>
  </div>

  <p class="say" aria-live="polite">{current.say}</p>

  <dl class="details">
    <div><dt>Structure</dt><dd>{current.shape}</dd></div>
    <div><dt>Best for</dt><dd>{current.bestFor}</dd></div>
    <div><dt>Speed &amp; quota</dt><dd>{current.quota}</dd></div>
    <div><dt>Availability</dt><dd>{current.availability}</dd></div>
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
  svg { display: block; max-width: 100%; }
  .node { fill: var(--raised); stroke: var(--line); stroke-width: 1.5; }
  .node.hi { stroke: var(--focus); stroke-width: 2; }
  .edge { stroke: var(--soft); stroke-width: 1.5; }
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
