<script lang="ts">
  interface Step {
    label: string;
    clock: string;
    real: string;
    mainState: string;
    workerState: string;
    say: string;
  }

  const steps: Step[] = [
    {
      label: '1. Enter bubble',
      clock: '0.000 s',
      real: '0 ms',
      mainState: 'running (starts worker, waits on select)',
      workerState: 'running (calls time.Sleep(10 * time.Second))',
      say: 'synctest.Test creates an isolated bubble with a fake clock starting at 0. Both goroutines belong to this bubble.',
    },
    {
      label: '2. Durably blocked',
      clock: '0.000 s -> 10.000 s',
      real: '0 ms',
      mainState: 'durably blocked on <-ch / time.After(15s)',
      workerState: 'durably blocked on time.Sleep(10s)',
      say: 'Every goroutine in the bubble is durably blocked on channels or timers inside the bubble. Fake time jumps straight to the next timer (10s) without waiting.',
    },
    {
      label: '3. Worker wakes & sends',
      clock: '10.000 s',
      real: '< 1 ms',
      mainState: 'receives "done" from ch, test passes',
      workerState: 'sends "done" on ch, exits',
      say: 'The 10-second sleep finishes in under a millisecond of real time, and the test checks the result deterministically.',
    },
  ];

  let at = $state(0);
  const cur = $derived(steps[at]);
</script>

<div class="board">
  <div class="row" role="group" aria-label="Bubble timeline">
    {#each steps as s, i}
      <button type="button" aria-pressed={at === i} onclick={() => (at = i)}>
        {s.label}
      </button>
    {/each}
  </div>

  <div class="bubble" aria-live="polite">
    <div class="bubble-head">
      <span class="tag">synctest bubble</span>
      <span class="mono">fake clock: <strong class="paper pill">{cur.clock}</strong></span>
      <span class="mono soft">real elapsed: {cur.real}</span>
    </div>

    <div class="lanes">
      <div class="lane">
        <span class="gname mono">test goroutine</span>
        <span class="state">{cur.mainState}</span>
      </div>
      <div class="lane">
        <span class="gname mono">spawned goroutine</span>
        <span class="state">{cur.workerState}</span>
      </div>
    </div>
  </div>

  <p class="say" aria-live="polite">{cur.say}</p>
</div>

<style>
  .bubble {
    border: 2px dashed var(--focus);
    border-radius: var(--radius-s);
    padding: 1rem;
    display: grid;
    gap: 0.9rem;
    background: var(--page);
  }
  .bubble-head {
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem 1.25rem;
    align-items: center;
  }
  .tag {
    font-weight: 700;
    color: var(--focus);
    font-size: 0.9rem;
  }
  .pill {
    padding: 0.15rem 0.45rem;
    border-radius: 4px;
  }
  .soft {
    color: var(--soft);
    font-size: 0.9rem;
  }
  .lanes {
    display: grid;
    gap: 0.6rem;
  }
  .lane {
    background: var(--panel);
    padding: 0.65rem 0.85rem;
    border-radius: var(--radius-s);
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem 1rem;
    justify-content: space-between;
    align-items: center;
  }
  .gname {
    font-weight: 700;
  }
  .state {
    color: var(--soft);
    font-size: 0.95rem;
  }
</style>
