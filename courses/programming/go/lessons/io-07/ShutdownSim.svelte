<script lang="ts">
  // Simulates http.Server.Shutdown(ctx) draining an in-flight request vs timing out.
  let handlerMs = $state<60 | 200>(60);
  let timeoutMs = $state<200 | 30>(200);
  let step = $state(0);

  const succeeds = $derived(handlerMs <= timeoutMs);

  const steps = $derived([
    {
      listener: 'Open (accepting)',
      inflight: '1 active (0 ms)',
      result: 'Running',
      say: 'A request arrives. The handler needs ' + handlerMs + ' ms to finish.',
    },
    {
      listener: 'Closed (new conns refused)',
      inflight: `1 active (${Math.min(15, handlerMs)} ms)`,
      result: `Shutdown(ctx) waiting (budget ${timeoutMs} ms)`,
      say: 'SIGTERM arrives. Shutdown closes the listener immediately, returns http.ErrServerClosed from Serve, and waits for active requests.',
    },
    succeeds
      ? {
          listener: 'Closed',
          inflight: '0 active (finished at ' + handlerMs + ' ms)',
          result: 'Shutdown returned <nil>',
          say: `The handler finished in ${handlerMs} ms inside the ${timeoutMs} ms budget. Shutdown returned <nil>.`,
        }
      : {
          listener: 'Closed',
          inflight: `1 still active at ${timeoutMs} ms`,
          result: 'Shutdown returned context deadline exceeded',
          say: `The ${timeoutMs} ms budget expired before the ${handlerMs} ms handler finished. Shutdown returned context deadline exceeded.`,
        },
  ]);

  const current = $derived(steps[step] ?? steps[0]);
</script>

<div class="board">
  <div class="row" role="group" aria-label="Timing scenario">
    <button type="button" aria-pressed={handlerMs === 60 && timeoutMs === 200} onclick={() => { handlerMs = 60; timeoutMs = 200; step = 0; }}>
      Handler 60ms, budget 200ms
    </button>
    <button type="button" aria-pressed={handlerMs === 200 && timeoutMs === 30} onclick={() => { handlerMs = 200; timeoutMs = 30; step = 0; }}>
      Handler 200ms, budget 30ms
    </button>
  </div>

  <div class="row" role="group" aria-label="Step">
    {#each steps as _, i}
      <button type="button" aria-pressed={step === i} onclick={() => (step = i)}>
        Step {i + 1}
      </button>
    {/each}
  </div>

  <div class="state">
    <div>
      <p class="label">Listener</p>
      <p class="mono box">{current.listener}</p>
    </div>
    <div>
      <p class="label">In-flight request</p>
      <p class="mono box" class:paper={step === 2 && succeeds}>{current.inflight}</p>
    </div>
    <div>
      <p class="label">Shutdown(ctx)</p>
      <p class="mono box" class:paper={step === 2 && succeeds}>{current.result}</p>
    </div>
  </div>

  <p class="say" aria-live="polite">{current.say}</p>
</div>

<style>
  .state {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(12rem, 1fr));
    gap: 0.75rem;
  }
  .label {
    color: var(--soft);
    font-size: 0.9rem;
    margin-bottom: 0.35rem;
  }
  .box {
    padding: 0.6rem 0.75rem;
    border: 1.5px solid var(--line);
    border-radius: var(--radius-s);
  }
</style>
