<script lang="ts">
  type Stage = 'graph' | 'shake' | 'split';

  let stage = $state<Stage>('graph');

  const stages: { id: Stage; label: string; say: string }[] = [
    {
      id: 'graph',
      label: '1. Module graph',
      say: 'The bundler starts at app.js, follows every static import, and builds a dependency graph.',
    },
    {
      id: 'shake',
      label: '2. Tree shaking',
      say: 'Because math.js uses static ES exports and has no side effects, unused multiply() is dropped from the bundle.',
    },
    {
      id: 'split',
      label: '3. Code splitting',
      say: 'Dynamic import("./chart.js") marks a split point, so chart.js becomes a separate chunk loaded only on demand.',
    },
  ];

  const current = $derived(stages.find((s) => s.id === stage)!);
</script>

<div class="board">
  <div class="row">
    {#each stages as s}
      <button type="button" class="mono" aria-pressed={stage === s.id} onclick={() => (stage = s.id)}>
        {s.label}
      </button>
    {/each}
  </div>

  <div class="grid" role="region" aria-label="Bundler pipeline">
    <div class="col">
      <p class="head">Source files</p>
      <div class="card mono">
        <div class="fname">app.js (entry)</div>
        <div class="line">import &#123; add &#125; from './math.js'</div>
        <div class="line" class:hl={stage === 'split'}>
          {stage === 'split' ? "btn.onclick = () => import('./chart.js')" : "import { draw } from './chart.js'"}
        </div>
      </div>
      <div class="card mono">
        <div class="fname">math.js</div>
        <div class="line">export const add = ...</div>
        <div class="line" class:dropped={stage === 'shake'}>
          export const multiply = ... {stage === 'shake' ? '(unused)' : ''}
        </div>
      </div>
      <div class="card mono">
        <div class="fname">chart.js</div>
        <div class="line">export function draw() ...</div>
      </div>
    </div>

    <div class="col">
      <p class="head">Output bundle</p>
      <div class="card mono out">
        <div class="fname">bundle.js</div>
        <div class="line">add()</div>
        {#if stage === 'graph'}
          <div class="line">multiply()</div>
          <div class="line">draw()</div>
        {:else if stage === 'shake'}
          <div class="line">draw()</div>
          <div class="note">multiply() removed</div>
        {:else}
          <div class="note">draw() moved out</div>
        {/if}
      </div>

      {#if stage === 'split'}
        <div class="card mono chunk">
          <div class="fname">chunk-chart.js (lazy)</div>
          <div class="line">draw()</div>
        </div>
      {/if}
    </div>
  </div>

  <p class="say" aria-live="polite">{current.say}</p>
</div>

<style>
  .grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 1rem;
    padding: 0.5rem 0;
  }
  .col {
    display: grid;
    gap: 0.5rem;
    align-content: start;
  }
  .head {
    color: var(--soft);
    font-size: 0.85rem;
    margin: 0;
  }
  .card {
    background: var(--raised);
    border: 1px solid var(--line);
    border-radius: 0.5rem;
    padding: 0.65rem 0.75rem;
    display: grid;
    gap: 0.2rem;
    font-size: 0.85rem;
  }
  .fname {
    font-weight: 700;
  }
  .line {
    color: var(--soft);
  }
  .hl {
    color: var(--good);
    font-weight: 700;
  }
  .dropped {
    text-decoration: line-through;
    opacity: 0.6;
  }
  .out {
    border-color: var(--good);
  }
  .chunk {
    border-style: dashed;
    border-color: var(--focus);
  }
  .note {
    color: var(--good);
    font-size: 0.8rem;
  }
  @media (max-width: 600px) {
    .grid {
      grid-template-columns: 1fr;
    }
  }
</style>
