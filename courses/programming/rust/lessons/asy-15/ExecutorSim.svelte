<script lang="ts">
  // Results from a real run of executor_proj with rustc 1.100.1 (edition 2024, std only, zero crates).
  interface Step {
    label: string;
    queue: string[];
    active: string;
    timers: string[];
    log: string[];
    say: string;
  }

  const steps: Step[] = [
    {
      label: '1. Spawn both',
      queue: ['slow', 'fast'],
      active: '(executor not started yet)',
      timers: [],
      log: [],
      say: 'spawner.spawn pushes Arc<Task> for slow (60 ms) and fast (20 ms) into the mpsc ready queue, then drop(spawner) closes the external sender.',
    },
    {
      label: '2. Poll slow',
      queue: ['fast'],
      active: 'slow -> Poll::Pending',
      timers: ['slow thread: sleeping 60 ms'],
      log: ['[slow] poll -> Pending'],
      say: 'Executor pops slow, builds a Waker from Arc<Task>, and polls it. TimerFuture stores the Waker, spawns a 60 ms timer thread, and returns Pending. Task goes back into its slot.',
    },
    {
      label: '3. Poll fast',
      queue: [],
      active: 'fast -> Poll::Pending',
      timers: ['slow thread: sleeping 60 ms', 'fast thread: sleeping 20 ms'],
      log: ['[slow] poll -> Pending', '[fast] poll -> Pending'],
      say: 'Executor pops fast and polls it. fast starts its 20 ms timer thread, stores its Waker, and returns Pending. Now ready.recv() blocks without burning CPU.',
    },
    {
      label: '4. fast wakes',
      queue: ['fast'],
      active: '(executor wakes from recv)',
      timers: ['slow thread: sleeping 60 ms'],
      log: ['[slow] poll -> Pending', '[fast] poll -> Pending', '[fast] timer fired -> wake()'],
      say: 'After 20 ms, fast\'s timer thread sets completed = true and calls waker.wake(). Task::wake pushes Arc<Task> for fast back onto the ready queue.',
    },
    {
      label: '5. fast finishes',
      queue: [],
      active: 'fast -> Poll::Ready(())',
      timers: ['slow thread: sleeping 60 ms'],
      log: [
        '[slow] poll -> Pending',
        '[fast] poll -> Pending',
        '[fast] timer fired -> wake()',
        '[fast] poll -> Ready',
        '[fast] finished',
      ],
      say: 'Executor pops fast and polls it again. completed is true, so TimerFuture returns Poll::Ready(()). The future is dropped and fast\'s clone of the queue sender drops too.',
    },
    {
      label: '6. slow wakes',
      queue: ['slow'],
      active: '(executor wakes from recv)',
      timers: [],
      log: [
        '[slow] poll -> Pending',
        '[fast] poll -> Pending',
        '[fast] timer fired -> wake()',
        '[fast] poll -> Ready',
        '[fast] finished',
        '[slow] timer fired -> wake()',
      ],
      say: 'After 60 ms, slow\'s timer thread sets completed = true and calls waker.wake(), pushing slow back onto the ready queue.',
    },
    {
      label: '7. slow finishes & exit',
      queue: [],
      active: 'slow -> Poll::Ready(()) -> queue closed',
      timers: [],
      log: [
        '[slow] poll -> Pending',
        '[fast] poll -> Pending',
        '[fast] timer fired -> wake()',
        '[fast] poll -> Ready',
        '[fast] finished',
        '[slow] timer fired -> wake()',
        '[slow] poll -> Ready',
        '[slow] finished',
        'executor: queue closed, exiting',
      ],
      say: 'slow completes and drops the final SyncSender clone. Because spawner was already dropped, ready.recv() returns Err and executor.run() exits cleanly.',
    },
  ];

  let at = $state(0);
  const now = $derived(steps[at]);
</script>

<div class="board">
  <p>Step through the real <span class="mono">std</span>-only executor run (slow = 60 ms, fast = 20 ms).</p>

  <div class="row" role="group" aria-label="Step controls">
    <button type="button" onclick={() => (at = Math.max(0, at - 1))} disabled={at === 0}>Back</button>
    <button type="button" onclick={() => (at = Math.min(steps.length - 1, at + 1))} disabled={at === steps.length - 1}>Next</button>
    <button type="button" onclick={() => (at = 0)}>Reset</button>
    <span class="step-count mono">Step {at + 1} of {steps.length}</span>
  </div>

  <div class="row" role="group" aria-label="Jump to step">
    {#each steps as s, i}
      <button type="button" class="mono small-btn" aria-pressed={at === i} onclick={() => (at = i)}>{s.label}</button>
    {/each}
  </div>

  <div class="grid">
    <div class="box">
      <span class="tag">Ready queue (mpsc)</span>
      <div class="chips">
        {#if now.queue.length === 0}
          <span class="empty mono">(empty)</span>
        {:else}
          {#each now.queue as item}<span class="chip mono">{item}</span>{/each}
        {/if}
      </div>
    </div>
    <div class="box">
      <span class="tag">Executor thread</span>
      <span class="mono">{now.active}</span>
    </div>
    <div class="box">
      <span class="tag">Timer threads</span>
      <div class="chips">
        {#if now.timers.length === 0}
          <span class="empty mono">(none running)</span>
        {:else}
          {#each now.timers as t}<span class="chip timer mono">{t}</span>{/each}
        {/if}
      </div>
    </div>
  </div>

  <div class="log-box">
    <span class="tag">Terminal output so far</span>
    <pre>{now.log.length ? now.log.join('\n') : '(no output yet)'}</pre>
  </div>

  <p class="say" aria-live="polite">{now.say}</p>
</div>

<style>
  .step-count { color: var(--soft); font-size: 0.9rem; margin-left: auto; }
  .small-btn { font-size: 0.85rem; padding: 0.3rem 0.65rem; min-height: 2.3rem; }
  .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(11rem, 1fr)); gap: 0.6rem; }
  .box { background: var(--panel); border: 1.5px solid var(--line); border-radius: var(--radius-s); padding: 0.65rem 0.8rem; display: grid; gap: 0.35rem; align-content: start; min-width: 0; }
  .tag { font-size: 0.8rem; color: var(--soft); }
  .chips { display: flex; flex-wrap: wrap; gap: 0.35rem; }
  .chip { background: var(--raised); border: 1.5px solid var(--good); border-radius: 4px; padding: 0.15rem 0.5rem; font-size: 0.86rem; font-weight: 700; }
  .chip.timer { border-color: var(--owner); }
  .empty { color: var(--soft); font-size: 0.88rem; }
  .log-box { background: var(--panel); border: 1px solid var(--line); border-radius: var(--radius-s); padding: 0.65rem 0.8rem; display: grid; gap: 0.3rem; min-width: 0; }
  pre { font-size: 0.88rem; line-height: 1.5; white-space: pre-wrap; overflow-wrap: anywhere; min-height: 6.5em; }
  button:disabled { opacity: 0.45; cursor: not-allowed; }
</style>
