<script lang="ts">
  let mode = $state<'virtual-lock' | 'virtual-sync' | 'platform'>('virtual-lock');
  let step = $state(0);

  const scenarios = {
    'virtual-lock': {
      label: 'Virtual + ReentrantLock',
      carrier: 'Carrier-1',
      steps: [
        { carrier: 'runs V1', v1: 'RUNNING', v2: 'READY', say: 'Virtual thread V1 is mounted on Carrier-1.' },
        { carrier: 'runs V2', v1: 'PARKED (unmounted)', v2: 'RUNNING', say: 'V1 blocks on sleep() or ReentrantLock.lock(). The JVM unmounts V1 and mounts V2 on the same carrier.' },
        { carrier: 'runs V1', v1: 'RUNNING', v2: 'DONE', say: 'Both virtual threads share one OS carrier thread without wasting an OS thread while waiting.' },
      ],
    },
    'virtual-sync': {
      label: 'Virtual + synchronized (pinning)',
      carrier: 'Carrier-1',
      steps: [
        { carrier: 'runs V1 inside synchronized', v1: 'PINNED', v2: 'READY', say: 'V1 enters a synchronized block and then blocks on I/O or sleep().' },
        { carrier: 'stuck with V1', v1: 'PINNED (holds carrier)', v2: 'STARVED (waiting)', say: 'In Java 21, synchronized pins V1 to Carrier-1. The carrier cannot run V2 until V1 exits synchronized.' },
        { carrier: 'runs V2', v1: 'DONE', v2: 'RUNNING', say: 'Only after V1 leaves the synchronized block can Carrier-1 pick up V2.' },
      ],
    },
    platform: {
      label: 'Platform thread',
      carrier: 'OS thread T1',
      steps: [
        { carrier: '1:1 with T1', v1: 'RUNNING', v2: 'needs OS thread T2', say: 'Each platform thread owns its own OS thread and ~1 MB stack.' },
        { carrier: 'T1 blocked', v1: 'TIMED_WAITING', v2: 'needs OS thread T2', say: 'When T1 blocks on I/O, the OS thread sits idle. Scaling to 100 000 waiting tasks exhausts OS threads.' },
      ],
    },
  } as const;

  const current = $derived(scenarios[mode]);
  const s = $derived(current.steps[Math.min(step, current.steps.length - 1)]);

  function pick(m: typeof mode) {
    mode = m;
    step = 0;
  }
</script>

<div class="board">
  <div class="row" role="group" aria-label="Thread model">
    {#each (['virtual-lock', 'virtual-sync', 'platform'] as const) as m}
      <button type="button" class="mono" aria-pressed={mode === m} onclick={() => pick(m)}>{scenarios[m].label}</button>
    {/each}
  </div>
  <div class="cards" aria-live="polite">
    <div class="paper"><b>{current.carrier}</b><span class="mono">{s.carrier}</span></div>
    <div class="paper"><b>Task 1</b><span class="mono">{s.v1}</span></div>
    <div class="paper"><b>Task 2</b><span class="mono">{s.v2}</span></div>
  </div>
  <div class="row">
    <button type="button" disabled={step === 0} onclick={() => (step = Math.max(0, step - 1))}>Back</button>
    <button type="button" disabled={step >= current.steps.length - 1} onclick={() => (step = Math.min(current.steps.length - 1, step + 1))}>Next</button>
    <span class="mono">Step {step + 1} of {current.steps.length}</span>
  </div>
  <p class="say" aria-live="polite">{s.say}</p>
</div>

<style>
  .cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 0.75rem; }
  .paper { padding: 0.75rem; display: flex; flex-direction: column; gap: 0.35rem; }
</style>
