<script lang="ts">
  // Interactive goroutine leak simulator: unbuffered vs buffered(1) channel on timeout.
  type Mode = 'unbuffered' | 'buffered';
  let mode = $state<Mode>('unbuffered');
  let step = $state(0);

  const timelines: Record<Mode, { caller: string; worker: string; numG: number; say: string }[]> = {
    unbuffered: [
      { caller: 'created ch := make(chan int), started worker', worker: 'computing (20 ms)', numG: 2, say: 'Caller starts worker and enters select with a 5 ms timeout.' },
      { caller: 'timeout fired -> returned -1', worker: 'still computing', numG: 2, say: '5 ms passed. Caller took the timeout branch and returned -1.' },
      { caller: 'gone (ch has no receiver)', worker: 'blocked forever on ch <- 42', numG: 2, say: 'At 20 ms worker tries ch <- 42 on an unbuffered channel. Nobody will ever receive—goroutine leaked!' },
    ],
    buffered: [
      { caller: 'created ch := make(chan int, 1), started worker', worker: 'computing (20 ms)', numG: 2, say: 'Same setup, except ch has buffer capacity 1.' },
      { caller: 'timeout fired -> returned -1', worker: 'still computing', numG: 2, say: '5 ms passed. Caller returned -1 and left.' },
      { caller: 'gone', worker: 'sent 42 into buffer and exited', numG: 1, say: 'At 20 ms worker puts 42 into the 1-slot buffer without blocking and returns. GC cleans up ch. No leak!' },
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
  <div class="row" role="group" aria-label="Channel type">
    <button type="button" class="mono" aria-pressed={mode === 'unbuffered'} onclick={() => setMode('unbuffered')}>make(chan int)</button>
    <button type="button" class="mono" aria-pressed={mode === 'buffered'} onclick={() => setMode('buffered')}>make(chan int, 1)</button>
  </div>

  <div class="lanes">
    <div class="lane"><p class="name mono">firstResult()</p><p class="mono val" aria-live="polite">{now.caller}</p></div>
    <div class="lane"><p class="name mono">worker goroutine</p><p class="mono val" aria-live="polite">{now.worker}</p></div>
    <div class="lane"><p class="name mono">NumGoroutine()</p><p class="paper cell mono" aria-live="polite">{now.numG}</p></div>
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
  .lanes { display: grid; gap: 0.75rem; grid-template-columns: repeat(auto-fit, minmax(11rem, 1fr)); }
  .lane { border: 1.5px solid var(--line); border-radius: var(--radius-s); padding: 0.65rem 0.9rem; display: grid; gap: 0.35rem; }
  .name { color: var(--soft); font-size: 0.85rem; }
  .val { font-weight: 700; }
  .cell { display: inline-grid; place-items: center; width: 2.6rem; height: 2.2rem; border-radius: var(--radius-s); }
  .count { color: var(--soft); margin-left: auto; }
  button:disabled { opacity: 0.45; cursor: default; }
</style>
