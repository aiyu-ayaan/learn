<script lang="ts">
  interface Tool {
    id: string;
    label: string;
    flag: string;
    inspect: string;
    answers: string;
    example: string;
    say: string;
  }

  const tools: Tool[] = [
    {
      id: 'cpu',
      label: 'CPU profile',
      flag: 'go test -bench=. -cpuprofile=cpu.prof',
      inspect: 'go tool pprof -http=:8080 cpu.prof',
      answers: 'Where did CPU time go? Distinguishes flat (this function) from cum (this function + callees).',
      example: 'buildLinesSlow: flat 50ms (3.4%), cum 1390ms (93.9%) -> most time is inside fmt.Sprintf.',
      say: 'A CPU profile samples the call stack periodically. High cum with low flat means the function itself is cheap, but something it calls is hot.',
    },
    {
      id: 'heap',
      label: 'Heap profile',
      flag: 'go test -bench=. -memprofile=mem.prof',
      inspect: 'go tool pprof -alloc_space -top mem.prof',
      answers: 'Which lines allocate the most bytes (alloc_space) or hold memory live (inuse_space)?',
      example: 'buildLinesSlow: 346.65MB flat (80.38%) + fmt.Sprintf: 81MB (18.78%).',
      say: 'Use -alloc_space to reduce total garbage created in hot paths, and -inuse_space to find memory that stays alive.',
    },
    {
      id: 'trace',
      label: 'Execution trace',
      flag: 'go test -bench=. -trace=trace.out',
      inspect: 'go tool trace trace.out',
      answers: 'When do goroutines run, block on locks/channels, or pause for GC over time?',
      example: 'Timeline view of every processor (P), goroutine state, network wait, and GC mark/sweep.',
      say: 'Profiles aggregate totals across a run. An execution trace records a timeline so you can see why a request stalled or why cores sat idle.',
    },
  ];

  let at = $state(0);
  const cur = $derived(tools[at]);
</script>

<div class="board">
  <div class="row" role="group" aria-label="Diagnostic tool">
    {#each tools as t, i}
      <button type="button" aria-pressed={at === i} onclick={() => (at = i)}>
        {t.label}
      </button>
    {/each}
  </div>

  <div class="panel-grid" aria-live="polite">
    <div class="card">
      <span class="k">Record</span>
      <code class="mono paper pill">{cur.flag}</code>
    </div>
    <div class="card">
      <span class="k">Inspect</span>
      <code class="mono">{cur.inspect}</code>
    </div>
    <div class="card wide">
      <span class="k">Question it answers</span>
      <span>{cur.answers}</span>
    </div>
    <div class="card wide">
      <span class="k">What you see</span>
      <span class="mono soft">{cur.example}</span>
    </div>
  </div>

  <p class="say" aria-live="polite">{cur.say}</p>
</div>

<style>
  .panel-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(15rem, 1fr));
    gap: 0.75rem;
  }
  .card {
    background: var(--panel);
    padding: 0.85rem;
    border-radius: var(--radius-s);
    display: grid;
    gap: 0.35rem;
    align-content: start;
  }
  .card.wide {
    grid-column: 1 / -1;
  }
  .k {
    font-size: 0.82rem;
    color: var(--soft);
  }
  .pill {
    padding: 0.25rem 0.5rem;
    border-radius: 4px;
    width: fit-content;
  }
  .soft {
    color: var(--soft);
    font-size: 0.92rem;
  }
</style>
