<script lang="ts">
  // Results from real runs with Node v26.9.0.
  type Mode = 'manual' | 'timeout';

  interface Step {
    label: string;
    aborted: boolean;
    reason: string;
    listener: string;
    say: string;
  }

  const modes: Record<Mode, Step[]> = {
    manual: [
      { label: '1. Create controller', aborted: false, reason: 'undefined', listener: 'Waiting for abort event', say: 'new AbortController() gives you a controller and a read-only signal to pass into fetch or timers.' },
      { label: '2. Pass signal', aborted: false, reason: 'undefined', listener: 'Task watching signal.aborted', say: 'The async operation listens on signal and cleans up if aborted.' },
      { label: '3. Call ac.abort("user cancelled")', aborted: true, reason: '"user cancelled"', listener: 'abort event fired -> timer cleared', say: 'Calling ac.abort(reason) flips signal.aborted to true and fires the abort event.' },
    ],
    timeout: [
      { label: '1. AbortSignal.timeout(10)', aborted: false, reason: 'undefined', listener: '10 ms timer running', say: 'AbortSignal.timeout(10) creates a signal that aborts itself after 10 ms.' },
      { label: '2. 30 ms later', aborted: true, reason: 'TimeoutError', listener: 'throwIfAborted() throws TimeoutError', say: 'Once the timeout expires, signal.throwIfAborted() throws TimeoutError: The operation was aborted due to timeout.' },
    ],
  };

  let mode = $state<Mode>('manual');
  let at = $state(0);

  const steps = $derived(modes[mode]);
  const step = $derived(steps[at]);

  function setMode(next: Mode) {
    mode = next;
    at = 0;
  }
</script>

<div class="board">
  <div class="row" role="group" aria-label="Cancellation mode">
    <button type="button" aria-pressed={mode === 'manual'} onclick={() => setMode('manual')}>AbortController</button>
    <button type="button" aria-pressed={mode === 'timeout'} onclick={() => setMode('timeout')}>AbortSignal.timeout</button>
  </div>

  <div class="grid">
    <div class="box">
      <p class="head">signal.aborted</p>
      <p class="paper item mono">{String(step.aborted)}</p>
    </div>
    <div class="box">
      <p class="head">signal.reason</p>
      <p class="paper item mono">{step.reason}</p>
    </div>
    <div class="box">
      <p class="head">Task status</p>
      <p class="meta mono">{step.listener}</p>
    </div>
  </div>

  <div class="row">
    <button type="button" disabled={at === 0} onclick={() => (at -= 1)}>Back</button>
    <button type="button" disabled={at === steps.length - 1} onclick={() => (at += 1)}>Next</button>
    <button type="button" onclick={() => (at = 0)}>Reset</button>
    <span class="meta mono">{step.label} ({at + 1}/{steps.length})</span>
  </div>

  <p class="say" aria-live="polite">{step.say}</p>
</div>

<style>
  .grid { display: grid; gap: 0.75rem; grid-template-columns: repeat(auto-fit, minmax(11rem, 1fr)); }
  .box { border: 1px solid var(--line); border-radius: var(--radius-s); padding: 0.75rem; display: grid; gap: 0.4rem; align-content: start; }
  .head, .meta { color: var(--soft); font-size: 0.85rem; }
  .item { padding: 0.25rem 0.5rem; border-radius: 4px; width: fit-content; font-size: 0.9rem; }
  button:disabled { opacity: 0.45; cursor: not-allowed; }
</style>
