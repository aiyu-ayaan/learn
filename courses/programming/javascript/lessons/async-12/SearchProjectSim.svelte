<script lang="ts">
  // Results from real runs with Node v26.9.0.
  interface Step {
    time: string;
    event: string;
    timer: string;
    inFlight: string;
    shown: string;
    say: string;
  }

  const steps: Step[] = [
    {
      time: '0 ms',
      event: 'User types "p"',
      timer: 'Debounce 30 ms (id #1)',
      inFlight: 'none',
      shown: '—',
      say: 'search("p") starts a 30 ms debounce timer instead of firing a request immediately.',
    },
    {
      time: '10 ms',
      event: 'User types "pr"',
      timer: 'Cleared #1 -> new 30 ms (#2)',
      inFlight: 'none',
      shown: '—',
      say: 'Because 30 ms has not passed, "p" is cancelled before any request is even sent.',
    },
    {
      time: '40 ms',
      event: 'Debounce #2 fires',
      timer: 'idle',
      inFlight: 'GET "pr" (id=1, 20 ms)',
      shown: '—',
      say: '30 ms after "pr", searchApi("pr") starts with AbortController #1 and latestId = 1.',
    },
    {
      time: '50 ms',
      event: 'User types "pro"',
      timer: 'Debounce 30 ms (#3)',
      inFlight: 'GET "pr" (finishes at 60 ms)',
      shown: '—',
      say: 'User types "pro". Debounce #3 waits 30 ms; meanwhile "pr" is still in flight.',
    },
    {
      time: '60 ms',
      event: '"pr" resolves',
      timer: 'Debounce 30 ms (#3, 20 ms left)',
      inFlight: 'none',
      shown: 'pr: [promise, prototype, proxy]',
      say: 'id=1 === latestId (1), so "pr" results are shown.',
    },
    {
      time: '80 ms',
      event: 'Debounce #3 fires -> "pro"',
      timer: 'idle',
      inFlight: 'GET "pro" (id=2, 20 ms)',
      shown: 'pr: [promise, prototype, proxy]',
      say: 'Any older controller is aborted, latestId becomes 2, and "pro" is fetched.',
    },
    {
      time: '100 ms',
      event: '"pro" resolves',
      timer: 'idle',
      inFlight: 'none',
      shown: 'pro: [promise, prototype, proxy]',
      say: 'id=2 === latestId (2), so the final results for "pro" are shown.',
    },
  ];

  let at = $state(0);
  const step = $derived(steps[at]);
</script>

<div class="board">
  <div class="grid">
    <div class="box">
      <p class="head">Time & event</p>
      <p class="paper item mono">{step.time}</p>
      <p class="meta">{step.event}</p>
    </div>
    <div class="box">
      <p class="head">Debounce & in-flight</p>
      <p class="meta mono">Timer: {step.timer}</p>
      <p class="meta mono">Request: {step.inFlight}</p>
    </div>
    <div class="box">
      <p class="head">Shown</p>
      <p class="paper item mono">{step.shown}</p>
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
  .grid { display: grid; gap: 0.75rem; grid-template-columns: repeat(auto-fit, minmax(12rem, 1fr)); }
  .box { border: 1px solid var(--line); border-radius: var(--radius-s); padding: 0.75rem; display: grid; gap: 0.4rem; align-content: start; }
  .head, .meta { color: var(--soft); font-size: 0.85rem; }
  .item { padding: 0.25rem 0.5rem; border-radius: 4px; width: fit-content; font-size: 0.9rem; }
  button:disabled { opacity: 0.45; cursor: not-allowed; }
</style>
