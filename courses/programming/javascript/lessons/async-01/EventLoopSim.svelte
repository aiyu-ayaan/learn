<script lang="ts">
  // Results from real runs with Node v26.9.0.
  type Mode = 'normal' | 'blocked';

  interface Step {
    label: string;
    stack: string[];
    queue: string[];
    render: string;
    output: string[];
    say: string;
  }

  const modes: Record<Mode, { title: string; steps: Step[] }> = {
    normal: {
      title: 'Quick script + timer',
      steps: [
        {
          label: '1. Run line 1',
          stack: ["console.log('1: start')"],
          queue: [],
          render: 'Waiting for stack to empty',
          output: ['1: start'],
          say: 'The call stack runs console.log("1: start") immediately and prints it.',
        },
        {
          label: '2. Schedule timer',
          stack: ['setTimeout(cb, 0)'],
          queue: ['cb (timer)'],
          render: 'Waiting for stack to empty',
          output: ['1: start'],
          say: 'setTimeout hands cb to the host timer. Even at 0 ms, cb goes to the task queue, not the stack.',
        },
        {
          label: '3. Run line 3',
          stack: ["console.log('3: end')"],
          queue: ['cb (timer)'],
          output: ['1: start', '3: end'],
          render: 'Waiting for stack to empty',
          say: 'The synchronous script finishes and prints "3: end". Now the call stack is empty.',
        },
        {
          label: '4. Paint frame',
          stack: [],
          queue: ['cb (timer)'],
          output: ['1: start', '3: end'],
          render: 'Browser can paint if needed',
          say: 'Between tasks, the browser can update the screen because the call stack is clear.',
        },
        {
          label: '5. Run queued task',
          stack: ["cb() -> console.log('2: timer')"],
          queue: [],
          output: ['1: start', '3: end', '2: timer'],
          render: 'Idle after task',
          say: 'The event loop moves cb from the task queue onto the empty stack, printing "2: timer".',
        },
      ],
    },
    blocked: {
      title: 'Slow loop blocks the thread',
      steps: [
        {
          label: '1. Schedule timer',
          stack: ['setTimeout(cb, 0)'],
          queue: ['cb (timer)'],
          render: 'Waiting for stack to empty',
          output: ['1: start'],
          say: 'The timer callback cb is ready in the task queue almost immediately.',
        },
        {
          label: '2. Heavy loop runs',
          stack: ['heavyWork() // 500 ms'],
          queue: ['cb (timer)', 'click handler'],
          render: 'Blocked! Cannot paint',
          output: ['1: start'],
          say: 'While heavyWork() stays on the call stack, the event loop cannot pop cb or paint a frame.',
        },
        {
          label: '3. Loop finishes',
          stack: [],
          queue: ['cb (timer)', 'click handler'],
          render: 'Now free to paint',
          output: ['1: start', '3: end'],
          say: 'Only after heavyWork() returns does the stack empty so queued tasks and rendering can run.',
        },
        {
          label: '4. Queued tasks run',
          stack: ['cb()'],
          queue: ['click handler'],
          output: ['1: start', '3: end', '2: timer'],
          render: 'Responsive again',
          say: 'The event loop takes one task at a time from the queue, then checks rendering again.',
        },
      ],
    },
  };

  let mode = $state<Mode>('normal');
  let at = $state(0);

  const flow = $derived(modes[mode]);
  const step = $derived(flow.steps[at]);

  function pickMode(next: Mode) {
    mode = next;
    at = 0;
  }
</script>

<div class="board">
  <div class="row" role="group" aria-label="Event loop scenario">
    <button type="button" aria-pressed={mode === 'normal'} onclick={() => pickMode('normal')}>Quick script</button>
    <button type="button" aria-pressed={mode === 'blocked'} onclick={() => pickMode('blocked')}>Slow loop</button>
  </div>

  <div class="grid">
    <div class="box">
      <p class="head">Call stack</p>
      {#if step.stack.length}
        {#each step.stack as item}<p class="paper item mono">{item}</p>{/each}
      {:else}
        <p class="empty mono">(empty)</p>
      {/if}
    </div>
    <div class="box">
      <p class="head">Task queue</p>
      {#if step.queue.length}
        {#each step.queue as item}<p class="paper item mono">{item}</p>{/each}
      {:else}
        <p class="empty mono">(empty)</p>
      {/if}
    </div>
    <div class="box">
      <p class="head">Rendering</p>
      <p class="meta">{step.render}</p>
      <p class="head" style="margin-top:0.75rem">Output</p>
      <pre class="out">{step.output.join('\n')}</pre>
    </div>
  </div>

  <div class="row">
    <button type="button" disabled={at === 0} onclick={() => (at -= 1)}>Back</button>
    <button type="button" disabled={at === flow.steps.length - 1} onclick={() => (at += 1)}>Next</button>
    <button type="button" onclick={() => (at = 0)}>Reset</button>
    <span class="meta mono">{step.label} ({at + 1}/{flow.steps.length})</span>
  </div>

  <p class="say" aria-live="polite">{step.say}</p>
</div>

<style>
  .grid { display: grid; gap: 0.75rem; grid-template-columns: repeat(auto-fit, minmax(12rem, 1fr)); }
  .box { border: 1px solid var(--line); border-radius: var(--radius-s); padding: 0.75rem; display: grid; gap: 0.4rem; align-content: start; }
  .head { color: var(--soft); font-size: 0.85rem; font-weight: 650; }
  .item { padding: 0.35rem 0.55rem; border-radius: 4px; font-size: 0.9rem; }
  .empty, .meta { color: var(--soft); font-size: 0.9rem; }
  .out { font-size: 0.9rem; min-height: 4.8em; }
  button:disabled { opacity: 0.45; cursor: not-allowed; }
</style>
