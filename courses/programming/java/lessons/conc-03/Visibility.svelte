<script lang="ts">
  let useVolatile = $state(false);
  let step = $state(0);

  const stepsNoVol = [
    { writer: 'data = 0, ready = false', reader: 'cached ready = false', say: 'Initial state. Both threads start with data = 0 and ready = false.' },
    { writer: 'data = 42', reader: 'while (!ready) {}', say: 'Writer sets data = 42 in its local view. Reader spins on !ready.' },
    { writer: 'ready = true', reader: 'cached ready = false', say: 'Writer sets ready = true, but without volatile there is no happens-before edge.' },
    { writer: 'done', reader: 'may spin forever, or read data = 0', say: 'Reader may never see ready = true, or may see ready = true before data = 42.' },
  ];

  const stepsVol = [
    { writer: 'data = 0, ready = false', reader: 'ready = false', say: 'Initial state with volatile boolean ready = false.' },
    { writer: 'data = 42', reader: 'while (!ready) {}', say: 'Writer sets data = 42. Reader checks the volatile ready flag.' },
    { writer: 'ready = true (volatile write)', reader: 'reads ready == true (volatile read)', say: 'The volatile write creates a happens-before edge to the volatile read.' },
    { writer: 'done', reader: 'prints 42', say: 'Everything written before ready = true (including data = 42) is guaranteed visible to the reader.' },
  ];

  const current = $derived(useVolatile ? stepsVol : stepsNoVol);
  const s = $derived(current[step]);

  function toggle(v: boolean) {
    useVolatile = v;
    step = 0;
  }
</script>

<div class="board">
  <div class="row" role="group" aria-label="Field modifier">
    <button type="button" class="mono" aria-pressed={!useVolatile} onclick={() => toggle(false)}>boolean ready</button>
    <button type="button" class="mono" aria-pressed={useVolatile} onclick={() => toggle(true)}>volatile boolean ready</button>
  </div>
  <pre>{useVolatile ? 'static volatile boolean ready = false;\nstatic int data = 0;' : 'static boolean ready = false;\nstatic int data = 0;'}</pre>
  <div class="lanes" aria-live="polite">
    <div class="paper"><b>Writer thread</b><span class="mono">{s.writer}</span></div>
    <div class="paper"><b>Reader thread</b><span class="mono">{s.reader}</span></div>
  </div>
  <div class="row">
    <button type="button" disabled={step === 0} onclick={() => (step = Math.max(0, step - 1))}>Back</button>
    <button type="button" disabled={step >= current.length - 1} onclick={() => (step = Math.min(current.length - 1, step + 1))}>Next</button>
    <span class="mono">Step {step + 1} of {current.length}</span>
  </div>
  <p class="say" aria-live="polite">{s.say}</p>
</div>

<style>
  .lanes { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 0.75rem; }
  .paper { padding: 0.75rem; display: flex; flex-direction: column; gap: 0.35rem; }
</style>
