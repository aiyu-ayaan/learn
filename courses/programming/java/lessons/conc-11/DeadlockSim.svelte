<script lang="ts">
  let ordered = $state(false);
  let step = $state(0);

  const oppositeSteps = [
    { lockA: 'free', lockB: 'free', t1: 'ready', t2: 'ready', say: 'Thread 1 wants A then B. Thread 2 wants B then A.' },
    { lockA: 'held by T1', lockB: 'held by T2', t1: 'holds A, wants B', t2: 'holds B, wants A', say: 'T1 acquires A while T2 acquires B.' },
    { lockA: 'held by T1', lockB: 'held by T2', t1: 'BLOCKED on B', t2: 'BLOCKED on A', say: 'Deadlock. Neither thread can release its lock until it gets the other.' },
  ];

  const orderedSteps = [
    { lockA: 'free', lockB: 'free', t1: 'ready', t2: 'ready', say: 'Both threads always lock A before B.' },
    { lockA: 'held by T1', lockB: 'free', t1: 'holds A, wants B', t2: 'BLOCKED on A', say: 'T1 acquires A. T2 waits for A without holding B.' },
    { lockA: 'held by T1', lockB: 'held by T1', t1: 'holds A and B, finishes', t2: 'BLOCKED on A', say: 'T1 gets B, finishes, and releases both locks.' },
    { lockA: 'held by T2', lockB: 'held by T2', t1: 'DONE', t2: 'holds A and B, finishes', say: 'Now T2 acquires A, then B, and finishes too. No deadlock.' },
  ];

  const current = $derived(ordered ? orderedSteps : oppositeSteps);
  const s = $derived(current[Math.min(step, current.length - 1)]);

  function toggle(v: boolean) {
    ordered = v;
    step = 0;
  }
</script>

<div class="board">
  <div class="row" role="group" aria-label="Lock order">
    <button type="button" class="mono" aria-pressed={!ordered} onclick={() => toggle(false)}>Opposite order (A→B, B→A)</button>
    <button type="button" class="mono" aria-pressed={ordered} onclick={() => toggle(true)}>Same order (A→B, A→B)</button>
  </div>
  <div class="grid" aria-live="polite">
    <div class="paper"><b>lockA</b><span class="mono">{s.lockA}</span></div>
    <div class="paper"><b>lockB</b><span class="mono">{s.lockB}</span></div>
    <div class="paper"><b>Thread 1</b><span class="mono">{s.t1}</span></div>
    <div class="paper"><b>Thread 2</b><span class="mono">{s.t2}</span></div>
  </div>
  <div class="row">
    <button type="button" disabled={step === 0} onclick={() => (step = Math.max(0, step - 1))}>Back</button>
    <button type="button" disabled={step >= current.length - 1} onclick={() => (step = Math.min(current.length - 1, step + 1))}>Next</button>
    <span class="mono">Step {step + 1} of {current.length}</span>
  </div>
  <p class="say" aria-live="polite">{s.say}</p>
</div>

<style>
  .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 0.75rem; }
  .paper { padding: 0.75rem; display: flex; flex-direction: column; gap: 0.35rem; }
</style>
