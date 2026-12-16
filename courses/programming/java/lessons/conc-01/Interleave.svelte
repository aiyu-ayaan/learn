<script lang="ts">
  type Mode = 'join' | 'no-join' | 'run';
  let mode = $state<Mode>('join');
  let step = $state(0);

  const scenarios: Record<Mode, {
    label: string;
    code: string;
    steps: { main: string; worker: string; out: string; say: string }[];
  }> = {
    join: {
      label: 'start() + join()',
      code: 'worker.start();\nworker.join();\nSystem.out.println("main");',
      steps: [
        { main: 'RUNNABLE', worker: 'NEW', out: '(none)', say: 'new Thread(...) creates the worker object. No second stack is running yet.' },
        { main: 'RUNNABLE', worker: 'RUNNABLE', out: '(none)', say: 'worker.start() asks the OS for a new thread and runs its lambda.' },
        { main: 'WAITING', worker: 'RUNNABLE', out: 'worker', say: 'main calls worker.join() and pauses until worker finishes and prints "worker".' },
        { main: 'RUNNABLE', worker: 'TERMINATED', out: 'worker\nmain', say: 'worker is done, so main wakes up and prints "main". The order is fixed.' },
      ],
    },
    'no-join': {
      label: 'start() without join()',
      code: 'worker.start();\nSystem.out.println("main");',
      steps: [
        { main: 'RUNNABLE', worker: 'NEW', out: '(none)', say: 'worker exists as a Java object in state NEW.' },
        { main: 'RUNNABLE', worker: 'RUNNABLE', out: '(none)', say: 'worker.start() makes both threads runnable. The scheduler picks which runs next.' },
        { main: 'RUNNABLE', worker: 'RUNNABLE', out: 'main  (or worker)', say: 'Without join(), main does not wait. Either "main" or "worker" can print first.' },
        { main: 'TERMINATED', worker: 'TERMINATED', out: 'main\nworker', say: 'Both threads finish, in an order you do not control.' },
      ],
    },
    run: {
      label: 'run() directly',
      code: 'worker.run();\nSystem.out.println("main");',
      steps: [
        { main: 'RUNNABLE', worker: 'NEW', out: '(none)', say: 'worker is still in state NEW.' },
        { main: 'RUNNABLE', worker: 'NEW', out: 'worker', say: 'worker.run() is an ordinary method call on the main thread. No new thread starts.' },
        { main: 'RUNNABLE', worker: 'NEW', out: 'worker\nmain', say: 'main prints "main" after run() returns. worker.getState() never left NEW.' },
      ],
    },
  };

  const current = $derived(scenarios[mode]);
  const s = $derived(current.steps[Math.min(step, current.steps.length - 1)]);

  function pick(m: Mode) {
    mode = m;
    step = 0;
  }
</script>

<div class="board">
  <div class="row" role="group" aria-label="Call pattern">
    {#each (['join', 'no-join', 'run'] as const) as m}
      <button type="button" class="mono" aria-pressed={mode === m} onclick={() => pick(m)}>{scenarios[m].label}</button>
    {/each}
  </div>
  <pre>{current.code}</pre>
  <div class="states" aria-live="polite">
    <div class="paper"><b>main</b><span class="mono">{s.main}</span></div>
    <div class="paper"><b>worker</b><span class="mono">{s.worker}</span></div>
    <div class="paper"><b>Output</b><pre class="out">{s.out}</pre></div>
  </div>
  <div class="row">
    <button type="button" disabled={step === 0} onclick={() => (step = Math.max(0, step - 1))}>Back</button>
    <button type="button" disabled={step >= current.steps.length - 1} onclick={() => (step = Math.min(current.steps.length - 1, step + 1))}>Next</button>
    <span class="mono">Step {step + 1} of {current.steps.length}</span>
  </div>
  <p class="say" aria-live="polite">{s.say}</p>
</div>

<style>
  .states { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 0.75rem; }
  .paper { padding: 0.75rem; display: flex; flex-direction: column; gap: 0.35rem; }
  .out { margin: 0; font-size: 0.9rem; }
</style>
