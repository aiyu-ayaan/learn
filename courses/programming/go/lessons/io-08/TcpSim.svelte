<script lang="ts">
  // Simulates a TCP Accept loop with one goroutine per connection vs inline handling.
  let concurrent = $state(true);
  let step = $state(0);

  const steps = $derived.by(() => {
    if (concurrent) {
      return [
        { accept: 'ln.Accept() -> conn #1', g1: 'handle(conn #1) running', g2: 'idle', say: 'Client 1 connects. Accept returns conn #1 and spawns goroutine #1.' },
        { accept: 'ln.Accept() -> conn #2', g1: 'handle(conn #1) reading', g2: 'handle(conn #2) running', say: 'Accept is free immediately, so Client 2 connects and runs in goroutine #2 at the same time.' },
        { accept: 'ln.Accept() waiting', g1: 'echo: one -> Close()', g2: 'echo: two -> Close()', say: 'Each goroutine echoes its line and closes its own net.Conn via defer c.Close().' },
      ];
    }
    return [
      { accept: 'ln.Accept() -> conn #1', g1: 'handle(conn #1) blocking loop', g2: 'Client 2 waiting in OS backlog', say: 'Without go handle(c), the Accept loop itself is stuck inside handle(conn #1).' },
      { accept: 'Blocked in handle(conn #1)', g1: 'Still waiting for Client 1', g2: 'Client 2 cannot be accepted yet', say: 'Client 2 cannot get a response until Client 1 finishes and closes.' },
      { accept: 'ln.Accept() -> conn #2', g1: 'conn #1 closed', g2: 'handle(conn #2) finally starts', say: 'Only after conn #1 closes does the loop reach ln.Accept() for Client 2.' },
    ];
  });

  const cur = $derived(steps[step] ?? steps[0]);
</script>

<div class="board">
  <div class="row" role="group" aria-label="Dispatch mode">
    <button type="button" class="mono" aria-pressed={concurrent} onclick={() => { concurrent = true; step = 0; }}>
      go handle(c)
    </button>
    <button type="button" class="mono" aria-pressed={!concurrent} onclick={() => { concurrent = false; step = 0; }}>
      handle(c) inline
    </button>
  </div>

  <div class="row" role="group" aria-label="Step">
    {#each steps as _, i}
      <button type="button" aria-pressed={step === i} onclick={() => (step = i)}>
        Step {i + 1}
      </button>
    {/each}
  </div>

  <div class="lanes">
    <div>
      <p class="label">Accept loop</p>
      <p class="mono box">{cur.accept}</p>
    </div>
    <div>
      <p class="label">Client 1 ("one")</p>
      <p class="mono box" class:paper={concurrent && step >= 1}>{cur.g1}</p>
    </div>
    <div>
      <p class="label">Client 2 ("two")</p>
      <p class="mono box" class:paper={concurrent && step >= 1}>{cur.g2}</p>
    </div>
  </div>

  <p class="say" aria-live="polite">{cur.say}</p>
</div>

<style>
  .lanes {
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
