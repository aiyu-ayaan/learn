<script lang="ts">
  // Results from real runs with Node v26.9.0.
  type Mode = 'buggy' | 'safe';

  interface Step {
    time: string;
    inFlight: string[];
    shown: string;
    say: string;
  }

  const modes: Record<Mode, Step[]> = {
    buggy: [
      { time: '0 ms', inFlight: ['"a" (40 ms)', '"ab" (10 ms)'], shown: '""', say: 'User types "a", then quickly types "ab". Both requests are in flight.' },
      { time: '10 ms', inFlight: ['"a" (30 ms left)'], shown: 'results for "ab"', say: 'The newer "ab" request is faster and finishes first, updating the screen.' },
      { time: '40 ms', inFlight: [], shown: 'results for "a"', say: 'The older "a" request finishes last and overwrites the newer "ab" results!' },
    ],
    safe: [
      { time: '0 ms', inFlight: ['id=1 "a" (40 ms)', 'id=2 "ab" (10 ms)'], shown: '""', say: 'Each call captures a monotonically increasing id. latestId is now 2.' },
      { time: '10 ms', inFlight: ['id=1 "a" (30 ms left)'], shown: 'results for "ab"', say: 'id=2 finishes and matches latestId (2), so the screen updates to "ab".' },
      { time: '40 ms', inFlight: [], shown: 'results for "ab"', say: 'id=1 finishes, sees 1 !== latestId (2), and discards its stale response.' },
    ],
  };

  let mode = $state<Mode>('buggy');
  let at = $state(0);

  const steps = $derived(modes[mode]);
  const step = $derived(steps[at]);

  function setMode(next: Mode) {
    mode = next;
    at = 0;
  }
</script>

<div class="board">
  <div class="row" role="group" aria-label="Race handling mode">
    <button type="button" aria-pressed={mode === 'buggy'} onclick={() => setMode('buggy')}>Buggy (no guard)</button>
    <button type="button" aria-pressed={mode === 'safe'} onclick={() => setMode('safe')}>Safe (latestId)</button>
  </div>

  <div class="grid">
    <div class="box">
      <p class="head">Clock</p>
      <p class="paper item mono">{step.time}</p>
    </div>
    <div class="box">
      <p class="head">In-flight requests</p>
      {#if step.inFlight.length}
        {#each step.inFlight as item}<p class="paper item mono">{item}</p>{/each}
      {:else}
        <p class="meta mono">(none)</p>
      {/if}
    </div>
    <div class="box">
      <p class="head">Shown on screen</p>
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
  .grid { display: grid; gap: 0.75rem; grid-template-columns: repeat(auto-fit, minmax(11rem, 1fr)); }
  .box { border: 1px solid var(--line); border-radius: var(--radius-s); padding: 0.75rem; display: grid; gap: 0.4rem; align-content: start; }
  .head, .meta { color: var(--soft); font-size: 0.85rem; }
  .item { padding: 0.25rem 0.5rem; border-radius: 4px; width: fit-content; font-size: 0.9rem; }
  button:disabled { opacity: 0.45; cursor: not-allowed; }
</style>
