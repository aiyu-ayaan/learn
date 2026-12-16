<script lang="ts">
  // Results from real runs with Node v26.9.0.
  interface Step {
    label: string;
    stack: string[];
    micro: string[];
    macro: string[];
    output: string[];
    say: string;
  }

  const steps: Step[] = [
    {
      label: '1. Sync start',
      stack: ["console.log('1: sync start')"],
      micro: [],
      macro: [],
      output: ['1: sync start'],
      say: 'Synchronous code runs first on the call stack.',
    },
    {
      label: '2. Schedule timer',
      stack: ['setTimeout(cb, 0)'],
      micro: [],
      macro: ['cb (timer)'],
      output: ['1: sync start'],
      say: 'setTimeout puts its callback into the task queue (macrotasks).',
    },
    {
      label: '3. Schedule promise & microtask',
      stack: ['Promise.resolve().then(p)', 'queueMicrotask(m)'],
      micro: ['p (promise)', 'm (microtask)'],
      macro: ['cb (timer)'],
      output: ['1: sync start'],
      say: 'Resolved promise handlers and queueMicrotask go into the microtask queue.',
    },
    {
      label: '4. Sync end',
      stack: ["console.log('5: sync end')"],
      micro: ['p (promise)', 'm (microtask)'],
      macro: ['cb (timer)'],
      output: ['1: sync start', '5: sync end'],
      say: 'The call stack finishes the synchronous script and prints "5: sync end".',
    },
    {
      label: '5. Drain microtasks',
      stack: ['p()', 'm()'],
      micro: [],
      macro: ['cb (timer)'],
      output: ['1: sync start', '5: sync end', '3: promise', '4: microtask'],
      say: 'Before checking the task queue, the event loop empties the entire microtask queue.',
    },
    {
      label: '6. Run next task',
      stack: ['cb()'],
      micro: [],
      macro: [],
      output: ['1: sync start', '5: sync end', '3: promise', '4: microtask', '2: timer'],
      say: 'Only after all microtasks finish does the event loop pop the timer from the task queue.',
    },
  ];

  let at = $state(0);
  const step = $derived(steps[at]);
</script>

<div class="board">
  <div class="grid">
    <div class="box">
      <p class="head">Call stack</p>
      {#each step.stack as item}<p class="paper item mono">{item}</p>{/each}
    </div>
    <div class="box">
      <p class="head">Microtask queue (runs next)</p>
      {#if step.micro.length}
        {#each step.micro as item}<p class="paper item mono">{item}</p>{/each}
      {:else}
        <p class="empty mono">(empty)</p>
      {/if}
    </div>
    <div class="box">
      <p class="head">Task queue (timers)</p>
      {#if step.macro.length}
        {#each step.macro as item}<p class="paper item mono">{item}</p>{/each}
      {:else}
        <p class="empty mono">(empty)</p>
      {/if}
    </div>
  </div>

  <div class="outbox">
    <p class="head">Output</p>
    <pre class="out">{step.output.join('\n')}</pre>
  </div>

  <div class="row">
    <button type="button" disabled={at === 0} onclick={() => (at -= 1)}>Back</button>
    <button type="button" disabled={at === steps.length - 1} onclick={() => (at += 1)}>Next</button>
    <button type="button" onclick={() => (at = 0)}>Reset</button>
    <span class="empty mono">{step.label} ({at + 1}/{steps.length})</span>
  </div>

  <p class="say" aria-live="polite">{step.say}</p>
</div>

<style>
  .grid { display: grid; gap: 0.75rem; grid-template-columns: repeat(auto-fit, minmax(12rem, 1fr)); }
  .box, .outbox { border: 1px solid var(--line); border-radius: var(--radius-s); padding: 0.75rem; display: grid; gap: 0.4rem; align-content: start; }
  .head { color: var(--soft); font-size: 0.85rem; font-weight: 650; }
  .item { padding: 0.35rem 0.55rem; border-radius: 4px; font-size: 0.9rem; }
  .empty { color: var(--soft); font-size: 0.9rem; }
  .out { font-size: 0.9rem; min-height: 7.5em; }
  button:disabled { opacity: 0.45; cursor: not-allowed; }
</style>
