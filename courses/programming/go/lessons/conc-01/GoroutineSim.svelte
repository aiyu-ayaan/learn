<script lang="ts">
  // Step-by-step model of main starting a goroutine and exiting without waiting.
  type Mode = 'nowait' | 'sleep';
  let mode = $state<Mode>('nowait');
  let step = $state(0);

  const timelines: Record<Mode, { main: string; g1: string; out: string[]; say: string }[]> = {
    nowait: [
      { main: 'at go greet("world")', g1: 'not started', out: [], say: 'main is about to start a new goroutine.' },
      { main: 'at fmt.Println("done")', g1: 'queued (runnable)', out: [], say: 'go queued greet("world"), and main kept going without waiting.' },
      { main: 'returned', g1: 'stopped by exit', out: ['done'], say: 'main printed "done" and returned. The whole process exited before greet ran.' },
    ],
    sleep: [
      { main: 'at go greet("world")', g1: 'not started', out: [], say: 'main is about to start a new goroutine.' },
      { main: 'sleeping 10 ms', g1: 'running greet("world")', out: [], say: 'While main sleeps, the scheduler runs greet("world") on another goroutine.' },
      { main: 'at fmt.Println("done")', g1: 'finished', out: ['hello world'], say: 'greet("world") printed and returned while main was asleep.' },
      { main: 'returned', g1: 'finished', out: ['hello world', 'done'], say: 'main woke up, printed "done", and exited.' },
    ],
  };

  const frames = $derived(timelines[mode]);
  const now = $derived(frames[step]);

  function setMode(m: Mode) {
    mode = m;
    step = 0;
  }
</script>

<div class="board">
  <div class="row" role="group" aria-label="Program variant">
    <button type="button" aria-pressed={mode === 'nowait'} onclick={() => setMode('nowait')}>No wait</button>
    <button type="button" aria-pressed={mode === 'sleep'} onclick={() => setMode('sleep')}>With time.Sleep</button>
  </div>

  <div class="lanes">
    <div class="lane">
      <p class="name mono">main</p>
      <p class="state mono" aria-live="polite">{now.main}</p>
    </div>
    <div class="lane">
      <p class="name mono">goroutine 1: greet("world")</p>
      <p class="state mono" aria-live="polite">{now.g1}</p>
    </div>
  </div>

  <div class="out">
    <p class="label">Output so far</p>
    <pre aria-live="polite">{now.out.length ? now.out.join('\n') : '(nothing yet)'}</pre>
  </div>

  <div class="row">
    <button type="button" disabled={step === 0} onclick={() => (step -= 1)}>Back</button>
    <button type="button" disabled={step === frames.length - 1} onclick={() => (step += 1)}>Next</button>
    <button type="button" onclick={() => (step = 0)}>Reset</button>
    <span class="mono count" aria-live="polite">Step {step + 1} of {frames.length}</span>
  </div>

  <p class="say" aria-live="polite">{now.say}</p>
</div>

<style>
  .lanes { display: grid; gap: 0.75rem; grid-template-columns: repeat(auto-fit, minmax(13rem, 1fr)); }
  .lane { border: 1.5px solid var(--line); border-radius: var(--radius-s); padding: 0.75rem 1rem; display: grid; gap: 0.35rem; }
  .name { color: var(--soft); font-size: 0.9rem; }
  .state { font-weight: 700; }
  .out { border-top: 1px solid var(--line); padding-top: 0.75rem; }
  .label { color: var(--soft); margin-bottom: 0.3rem; }
  .count { color: var(--soft); margin-left: auto; }
  button:disabled { opacity: 0.45; cursor: default; }
</style>
