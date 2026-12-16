<script lang="ts">
  type Mode = 'transform' | 'left' | 'thrash';

  let mode = $state<Mode>('transform');
  let open = $state(false);

  const modes: { id: Mode; label: string; stages: string[]; say: string }[] = [
    {
      id: 'transform',
      label: 'transform: translateX(120px)',
      stages: ['Layout (skipped)', 'Paint (skipped)', 'Composite (runs)'],
      say: 'transform and opacity skip Layout and Paint, so animations stay smooth at 60fps.',
    },
    {
      id: 'left',
      label: 'style.left = "120px"',
      stages: ['Layout (runs)', 'Paint (runs)', 'Composite (runs)'],
      say: 'Changing geometry like left or width forces the browser to recompute layout and repaint pixels.',
    },
    {
      id: 'thrash',
      label: 'Write width, then read offsetWidth',
      stages: ['Forced Reflow × N', 'Paint (runs)', 'Composite (runs)'],
      say: 'Reading offsetWidth right after changing style forces a synchronous reflow immediately instead of batching.',
    },
  ];

  const current = $derived(modes.find((m) => m.id === mode)!);
</script>

<div class="board">
  <div class="row">
    {#each modes as m}
      <button type="button" class="mono" aria-pressed={mode === m.id} onclick={() => (mode = m.id)}>
        {m.label}
      </button>
    {/each}
    <button type="button" aria-pressed={open} onclick={() => (open = !open)}>
      classList.toggle('open'): {open ? 'on' : 'off'}
    </button>
  </div>

  <div class="stages">
    {#each current.stages as stage}
      <div class="stage mono" class:active={!stage.includes('skipped')}>
        {stage}
      </div>
    {/each}
  </div>

  <div class="box mono">
    <span>className:</span> <strong>{open ? 'card open' : 'card'}</strong>
  </div>

  <p class="say" aria-live="polite">{current.say}</p>
</div>

<style>
  .stages {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(10rem, 1fr));
    gap: 0.6rem;
  }
  .stage {
    border: 1.5px solid var(--line);
    border-radius: var(--radius-s);
    padding: 0.65rem 0.75rem;
    background: var(--panel);
    color: var(--soft);
    font-size: 0.9rem;
  }
  .stage.active {
    background: var(--paper);
    color: var(--paper-ink);
    border-color: var(--paper);
    font-weight: 700;
  }
  .box {
    border: 1.5px solid var(--line);
    border-radius: var(--radius-s);
    padding: 0.6rem 0.8rem;
    background: var(--panel);
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    font-size: 0.92rem;
  }
  .box span { color: var(--soft); }
</style>
