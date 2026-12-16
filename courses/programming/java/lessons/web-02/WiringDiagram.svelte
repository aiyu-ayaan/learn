<script lang="ts">
  interface Mode {
    name: string;
    code: string;
    graph: string;
    testable: string;
    say: string;
  }

  const modes: Mode[] = [
    {
      name: 'New inside class',
      code: 'OrderService() {\n  this.clock = Clock.systemUTC();\n}',
      graph: 'OrderService ──creates──▶ Clock.systemUTC()',
      testable: 'Hard to test: time always moves',
      say: 'When OrderService constructs its own Clock, a test cannot freeze time without changing the class.',
    },
    {
      name: 'Wired by hand',
      code: 'OrderService(OrderRepo repo, Clock clock) {\n  this.repo = repo;\n  this.clock = clock;\n}',
      graph: 'main() ──passes──▶ OrderService(repo, clock)',
      testable: 'Easy to test: pass Clock.fixed(...)',
      say: 'The caller creates the dependencies and passes them into the constructor. Production and tests pass different objects.',
    },
    {
      name: 'Container',
      code: '@Service\nOrderService(OrderRepo repo, Clock clock)',
      graph: 'Container ──inspects & wires──▶ OrderService',
      testable: 'Same constructor, wired at startup',
      say: 'A dependency injection container reads your constructors and builds the object graph for you at startup.',
    },
  ];

  let at = $state(0);
  const current = $derived(modes[at]);
</script>

<div class="board">
  <div class="row" role="group" aria-label="Wiring style">
    {#each modes as m, i}
      <button type="button" aria-pressed={at === i} onclick={() => (at = i)}>
        {m.name}
      </button>
    {/each}
  </div>

  <pre class="mono">{current.code}</pre>

  <div class="graph-row">
    <div class="box">
      <span class="lbl">Who creates dependencies</span>
      <p class="mono">{current.graph}</p>
    </div>
    <div class="box paper-box">
      <span class="lbl paper-lbl">Result</span>
      <p>{current.testable}</p>
    </div>
  </div>

  <p class="say" aria-live="polite">{current.say}</p>
</div>

<style>
  pre {
    margin: 0;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
  }
  .graph-row {
    display: grid;
    grid-template-columns: 1.3fr 1fr;
    gap: 0.65rem;
  }
  .box {
    border: 1.5px solid var(--line);
    border-radius: 6px;
    padding: 0.65rem 0.8rem;
  }
  .box p {
    margin: 0;
  }
  .lbl {
    display: block;
    font-size: 0.8rem;
    color: var(--soft);
    margin-bottom: 0.25rem;
  }
  .paper-box {
    background: var(--paper);
    color: var(--paper-ink);
    border-color: transparent;
  }
  .paper-lbl {
    color: var(--paper-ink);
    opacity: 0.7;
  }
  @media (max-width: 640px) {
    .graph-row {
      grid-template-columns: 1fr;
    }
  }
</style>
