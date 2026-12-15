<script lang="ts">
  // Results from real runs with rustc 1.100.1 (edition 2024) and tokio 1.54.2 on Linux.
  // Steps through a waker-driven executor (2 polls total) vs forgetting to wake (1 poll, stalled forever).
  type Mode = 'waker' | 'forgot';

  interface Frame {
    label: string;
    queue: string[];
    executor: string;
    timer: string;
    polls: number;
    done?: boolean;
    say: string;
  }

  const flows: Record<Mode, { title: string; frames: Frame[] }> = {
    waker: {
      title: 'With waker.wake() (2 polls)',
      frames: [
        {
          label: '1. Enqueue task',
          queue: ['task #0'],
          executor: 'Idle, ready to pop',
          timer: 'Sleeping 30 ms (waker: None)',
          polls: 0,
          say: 'Task #0 starts in the ready queue so the executor polls it once.',
        },
        {
          label: '2. Poll #1 -> Pending',
          queue: [],
          executor: 'Polled task #0 -> Pending',
          timer: 'Sleeping 30 ms (waker: Some(Waker #0))',
          polls: 1,
          say: 'TimerFuture is not ready yet. It clones cx.waker() into shared state and returns Poll::Pending.',
        },
        {
          label: '3. Executor parks',
          queue: [],
          executor: 'Parked on Condvar (0% CPU)',
          timer: 'Sleeping 30 ms (waker: Some(Waker #0))',
          polls: 1,
          say: 'The ready queue is empty, so the executor thread sleeps on its Condvar instead of busy-looping.',
        },
        {
          label: '4. Timer calls wake()',
          queue: ['task #0'],
          executor: 'Unparked by notify_one()',
          timer: 'ready = true (took & called Waker #0)',
          polls: 1,
          say: 'After 30 ms, the timer thread sets ready = true and calls waker.wake(), pushing task #0 back onto the queue.',
        },
        {
          label: '5. Poll #2 -> Ready',
          queue: [],
          executor: 'Polled task #0 -> Ready("timer done")',
          timer: 'Finished',
          polls: 2,
          done: true,
          say: 'The executor pops task #0 and polls it a second time. ready is true, so it returns Poll::Ready("timer done") after 2 polls total.',
        },
      ],
    },
    forgot: {
      title: 'Forgot to wake (stalls at 1 poll)',
      frames: [
        {
          label: '1. Enqueue task',
          queue: ['task #0'],
          executor: 'Idle, ready to pop',
          timer: 'Not storing cx.waker()',
          polls: 0,
          say: 'Task #0 enters the ready queue for its initial poll.',
        },
        {
          label: '2. Poll #1 -> Pending',
          queue: [],
          executor: 'Polled task #0 -> Pending',
          timer: 'Ignored _cx (no waker stored)',
          polls: 1,
          say: 'ForgotToWake returns Poll::Pending without saving or calling cx.waker().',
        },
        {
          label: '3. Stuck forever',
          queue: [],
          executor: 'Parked forever (0 wakeups)',
          timer: 'Nothing will ever call wake()',
          polls: 1,
          say: 'The ready queue stays empty. In our Tokio run after 50 ms: finished = false, polls = 1. Nobody ever wakes the task.',
        },
      ],
    },
  };

  let mode = $state<Mode>('waker');
  let stepIdx = $state(0);

  const flow = $derived(flows[mode]);
  const frame = $derived(flow.frames[stepIdx]);

  function setMode(next: Mode) {
    mode = next;
    stepIdx = 0;
  }

  function nextStep() {
    if (stepIdx < flow.frames.length - 1) stepIdx += 1;
  }

  function prevStep() {
    if (stepIdx > 0) stepIdx -= 1;
  }
</script>

<div class="board">
  <p>Watch how the ready queue, executor, and <code>Waker</code> coordinate so a task is polled only when ready.</p>
  <div class="row" role="group" aria-label="Wakeup behaviour">
    <button type="button" aria-pressed={mode === 'waker'} onclick={() => setMode('waker')}>With waker.wake()</button>
    <button type="button" aria-pressed={mode === 'forgot'} onclick={() => setMode('forgot')}>Forgot to wake</button>
  </div>

  <div class="row" role="group" aria-label="Step controls">
    <button type="button" onclick={prevStep} disabled={stepIdx === 0}>Back</button>
    <button type="button" onclick={nextStep} disabled={stepIdx === flow.frames.length - 1}>Next</button>
    <span class="mono soft">Step {stepIdx + 1} of {flow.frames.length}: {frame.label}</span>
  </div>

  <div class="zones">
    <div class="zone">
      <span class="label">Ready queue (VecDeque)</span>
      <div class="items">
        {#if frame.queue.length > 0}
          {#each frame.queue as item}
            <span class="paper item">{item}</span>
          {/each}
        {:else}
          <span class="empty mono">(empty)</span>
        {/if}
      </div>
    </div>

    <div class="zone" class:done={frame.done}>
      <span class="label">Executor</span>
      <span class="mono val">{frame.executor}</span>
      <span class="mono soft">Total polls: <b>{frame.polls}</b></span>
    </div>

    <div class="zone">
      <span class="label">Event source / Timer</span>
      <span class="mono val">{frame.timer}</span>
    </div>
  </div>

  <p class="say" aria-live="polite">{frame.say}</p>
</div>

<style>
  button:disabled { opacity: 0.45; cursor: not-allowed; }
  .zones { display: grid; grid-template-columns: repeat(auto-fit, minmax(11rem, 1fr)); gap: 0.65rem; }
  .zone { background: var(--panel); border: 1.5px solid var(--line); border-radius: var(--radius-s); padding: 0.75rem; display: grid; gap: 0.4rem; align-content: start; min-width: 0; }
  .zone.done { border-color: var(--good); }
  .label { color: var(--soft); font-size: 0.85rem; }
  .val { font-size: 0.9rem; overflow-wrap: anywhere; }
  .items { display: flex; flex-wrap: wrap; gap: 0.4rem; min-height: 2.1rem; align-items: center; }
  .item { padding: 0.25rem 0.55rem; border-radius: 4px; font-size: 0.86rem; }
  .empty { color: var(--soft); font-size: 0.86rem; }
  .soft { color: var(--soft); font-size: 0.88rem; }
  .soft b { color: var(--ink); }
</style>
