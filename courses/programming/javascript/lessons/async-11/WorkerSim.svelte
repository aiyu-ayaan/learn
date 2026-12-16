<script lang="ts">
  // Results from real runs with Node v26.9.0.
  type Mode = 'message' | 'shared';

  interface Step {
    label: string;
    main: string;
    worker: string;
    channel: string;
    say: string;
  }

  const modes: Record<Mode, Step[]> = {
    message: [
      { label: '1. Spawn worker', main: 'new Worker(...) -> stays responsive', worker: 'Starts its own JS engine & event loop', channel: '—', say: 'A worker runs on a separate OS thread with its own call stack and memory.' },
      { label: '2. postMessage', main: 'Listening on w.on("message")', worker: 'parentPort.postMessage(data)', channel: 'Structured clone copy', say: 'postMessage copies data across threads using structured cloning; mutating one copy never touches the other.' },
      { label: '3. Receive', main: 'Prints "from worker: done"', worker: 'Can exit or wait for more work', channel: 'Delivered to main event loop', say: 'The main thread receives the message as an event without ever blocking UI or timers.' },
    ],
    shared: [
      { label: '1. SharedArrayBuffer', main: 'sab = new SharedArrayBuffer(4)', worker: 'Receives reference to same bytes', channel: 'Shared bytes: [0]', say: 'SharedArrayBuffer lets both threads view the exact same bytes in memory.' },
      { label: '2. Atomics.add', main: 'Can read with Atomics.load', worker: 'Atomics.add(view, 0, 10)', channel: 'Shared bytes: [10]', say: 'Atomics.add updates the number in one indivisible step so concurrent writes do not lose updates.' },
    ],
  };

  let mode = $state<Mode>('message');
  let at = $state(0);

  const steps = $derived(modes[mode]);
  const step = $derived(steps[at]);

  function setMode(next: Mode) {
    mode = next;
    at = 0;
  }
</script>

<div class="board">
  <div class="row" role="group" aria-label="Worker communication">
    <button type="button" aria-pressed={mode === 'message'} onclick={() => setMode('message')}>postMessage (copy)</button>
    <button type="button" aria-pressed={mode === 'shared'} onclick={() => setMode('shared')}>SharedArrayBuffer + Atomics</button>
  </div>

  <div class="grid">
    <div class="box">
      <p class="head">Main thread</p>
      <p class="paper item mono">{step.main}</p>
    </div>
    <div class="box">
      <p class="head">Channel / Memory</p>
      <p class="meta mono">{step.channel}</p>
    </div>
    <div class="box">
      <p class="head">Worker thread</p>
      <p class="paper item mono">{step.worker}</p>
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
  .item { padding: 0.35rem 0.55rem; border-radius: 4px; font-size: 0.9rem; }
  button:disabled { opacity: 0.45; cursor: not-allowed; }
</style>
