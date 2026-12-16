<script lang="ts">
  // Results from real runs with Node v26.9.0.
  interface Step {
    line: string;
    caller: string;
    callee: string;
    output: string[];
    say: string;
  }

  const steps: Step[] = [
    {
      line: "console.log('1: before call')",
      caller: 'Running',
      callee: 'Not called yet',
      output: ['1: before call'],
      say: 'The caller starts and prints "1: before call".',
    },
    {
      line: "console.log('2: inside before await')",
      caller: 'Waiting for load() to return',
      callee: 'Running synchronously until await',
      output: ['1: before call', '2: inside before await'],
      say: 'Calling load() runs its body synchronously right up to the first await.',
    },
    {
      line: "const v = await Promise.resolve('tea')",
      caller: 'Resumes with Promise p',
      callee: 'Paused at await (waiting for microtask)',
      output: ['1: before call', '2: inside before await', '3: after call, got: true'],
      say: 'At await, load() pauses and immediately returns a pending Promise p to the caller, which prints "3: after call, got: true".',
    },
    {
      line: "console.log('4: inside after await:', v)",
      caller: 'Waiting on p.then(...)',
      callee: 'Resumed in microtask with v = "tea"',
      output: ['1: before call', '2: inside before await', '3: after call, got: true', '4: inside after await: tea'],
      say: 'Once the awaited promise settles, the rest of load() runs as a microtask with v = "tea".',
    },
    {
      line: 'return v.toUpperCase()',
      caller: 'p.then prints "5: returned: TEA"',
      callee: 'Finished (p fulfilled with "TEA")',
      output: ['1: before call', '2: inside before await', '3: after call, got: true', '4: inside after await: tea', '5: returned: TEA'],
      say: 'Returning "TEA" fulfills the promise p that load() returned earlier.',
    },
  ];

  let at = $state(0);
  const step = $derived(steps[at]);
</script>

<div class="board">
  <p class="mono active">{step.line}</p>

  <div class="grid">
    <div class="box">
      <p class="head">Caller</p>
      <p class="paper item mono">{step.caller}</p>
    </div>
    <div class="box">
      <p class="head">async function load()</p>
      <p class="paper item mono">{step.callee}</p>
    </div>
    <div class="box">
      <p class="head">Output</p>
      <pre class="out">{step.output.join('\n')}</pre>
    </div>
  </div>

  <div class="row">
    <button type="button" disabled={at === 0} onclick={() => (at -= 1)}>Back</button>
    <button type="button" disabled={at === steps.length - 1} onclick={() => (at += 1)}>Next</button>
    <button type="button" onclick={() => (at = 0)}>Reset</button>
    <span class="meta mono">Step {at + 1}/{steps.length}</span>
  </div>

  <p class="say" aria-live="polite">{step.say}</p>
</div>

<style>
  .active { color: var(--good); font-size: 0.95rem; }
  .grid { display: grid; gap: 0.75rem; grid-template-columns: repeat(auto-fit, minmax(12rem, 1fr)); }
  .box { border: 1px solid var(--line); border-radius: var(--radius-s); padding: 0.75rem; display: grid; gap: 0.4rem; align-content: start; }
  .head, .meta { color: var(--soft); font-size: 0.85rem; font-weight: 650; }
  .item { padding: 0.4rem 0.6rem; border-radius: 4px; font-size: 0.9rem; }
  .out { font-size: 0.9rem; min-height: 7.5em; }
  button:disabled { opacity: 0.45; cursor: not-allowed; }
</style>
