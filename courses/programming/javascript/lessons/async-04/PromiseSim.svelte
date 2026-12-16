<script lang="ts">
  type Mode = 'resolve' | 'reject' | 'missing-return';

  interface Step {
    state: 'pending' | 'fulfilled' | 'rejected';
    value: string;
    active: string;
    say: string;
  }

  const modes: Record<Mode, { title: string; steps: Step[] }> = {
    resolve: {
      title: 'Promise.resolve(2).then(n => n * 3).then(n => n + 1)',
      steps: [
        { state: 'pending', value: '—', active: 'new Promise(...)', say: 'A promise starts as pending while its work is in flight.' },
        { state: 'fulfilled', value: '2', active: 'resolve(2)', say: 'Calling resolve(2) settles the promise as fulfilled with value 2.' },
        { state: 'fulfilled', value: '6', active: '.then((n) => n * 3)', say: 'The first .then receives 2 and returns 6, settling the next promise with 6.' },
        { state: 'fulfilled', value: '7', active: '.then((n) => n + 1)', say: 'The second .then receives 6 and returns 7.' },
      ],
    },
    reject: {
      title: 'reject(new Error("empty")).then(...).catch(err => ...)',
      steps: [
        { state: 'pending', value: '—', active: 'new Promise(...)', say: 'The promise starts as pending.' },
        { state: 'rejected', value: 'Error: empty', active: 'reject(new Error("empty"))', say: 'Calling reject settles the promise as rejected with the error.' },
        { state: 'rejected', value: 'Error: empty', active: '.then(...) [skipped]', say: '.then only handles fulfilled promises, so it is skipped.' },
        { state: 'fulfilled', value: 'fallback', active: '.catch((err) => "fallback")', say: '.catch handles the rejection and returns a recovery value.' },
      ],
    },
    'missing-return': {
      title: 'Promise.resolve(2).then(n => { n * 3; }).then(n => ...)',
      steps: [
        { state: 'fulfilled', value: '2', active: 'Promise.resolve(2)', say: 'The starting promise is fulfilled with 2.' },
        { state: 'fulfilled', value: 'undefined', active: '.then((n) => { n * 3; })', say: 'Braces without return make the function return undefined.' },
        { state: 'fulfilled', value: 'undefined', active: '.then((n) => console.log(n))', say: 'The next .then receives undefined instead of 6.' },
      ],
    },
  };

  let mode = $state<Mode>('resolve');
  let at = $state(0);

  const flow = $derived(modes[mode]);
  const step = $derived(flow.steps[at]);

  function setMode(next: Mode) {
    mode = next;
    at = 0;
  }
</script>

<div class="board">
  <div class="row" role="group" aria-label="Promise chain mode">
    <button type="button" aria-pressed={mode === 'resolve'} onclick={() => setMode('resolve')}>Resolve chain</button>
    <button type="button" aria-pressed={mode === 'reject'} onclick={() => setMode('reject')}>Reject + catch</button>
    <button type="button" aria-pressed={mode === 'missing-return'} onclick={() => setMode('missing-return')}>Missing return</button>
  </div>

  <p class="mono code">{flow.title}</p>

  <div class="cards">
    <div class="box">
      <span class="label">State</span>
      <span class="paper badge mono">{step.state}</span>
    </div>
    <div class="box">
      <span class="label">Settled value</span>
      <span class="paper badge mono">{step.value}</span>
    </div>
    <div class="box">
      <span class="label">Active step</span>
      <span class="mono">{step.active}</span>
    </div>
  </div>

  <div class="row">
    <button type="button" disabled={at === 0} onclick={() => (at -= 1)}>Back</button>
    <button type="button" disabled={at === flow.steps.length - 1} onclick={() => (at += 1)}>Next</button>
    <button type="button" onclick={() => (at = 0)}>Reset</button>
    <span class="label mono">Step {at + 1}/{flow.steps.length}</span>
  </div>

  <p class="say" aria-live="polite">{step.say}</p>
</div>

<style>
  .code { font-size: 0.95rem; color: var(--soft); }
  .cards { display: grid; gap: 0.75rem; grid-template-columns: repeat(auto-fit, minmax(11rem, 1fr)); }
  .box { border: 1px solid var(--line); border-radius: var(--radius-s); padding: 0.75rem; display: grid; gap: 0.35rem; align-content: start; }
  .label { color: var(--soft); font-size: 0.85rem; }
  .badge { display: inline-block; padding: 0.2rem 0.5rem; border-radius: 4px; width: fit-content; }
  button:disabled { opacity: 0.45; cursor: not-allowed; }
</style>
