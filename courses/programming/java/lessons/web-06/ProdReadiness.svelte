<script lang="ts">
  interface State {
    name: string;
    config: string;
    health: string;
    metrics: string;
    say: string;
  }

  const states: State[] = [
    {
      name: 'Healthy',
      config: 'PORT=8080 (validated at startup)',
      health: 'GET /health -> 200 ok',
      metrics: 'GET /metrics -> requests_total 1',
      say: 'When the service is ready, /health returns 200 and /metrics exposes live counters.',
    },
    {
      name: 'DB down',
      config: 'PORT=8080 (validated at startup)',
      health: 'GET /health -> 503 unavailable',
      metrics: 'GET /metrics -> requests_total 1',
      say: 'When a dependency fails, /health switches to 503 so the load balancer stops sending new traffic.',
    },
    {
      name: 'Bad config',
      config: 'PORT=99999 -> IllegalArgumentException: bad port: 99999',
      health: '(server never starts)',
      metrics: '(server never starts)',
      say: 'Validate environment configuration before binding the socket so broken deploys fail immediately.',
    },
  ];

  let at = $state(0);
  const current = $derived(states[at]);
</script>

<div class="board">
  <div class="row" role="group" aria-label="Service state">
    {#each states as s, i}
      <button type="button" aria-pressed={at === i} onclick={() => (at = i)}>
        {s.name}
      </button>
    {/each}
  </div>

  <div class="grid">
    <div class="box">
      <span class="lbl">1. Configuration</span>
      <p class="mono">{current.config}</p>
    </div>
    <div class="box paper-box">
      <span class="lbl paper-lbl">2. Health check</span>
      <p class="mono">{current.health}</p>
    </div>
    <div class="box">
      <span class="lbl">3. Metrics</span>
      <p class="mono">{current.metrics}</p>
    </div>
  </div>

  <p class="say" aria-live="polite">{current.say}</p>
</div>

<style>
  .grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 0.65rem;
  }
  .box {
    border: 1.5px solid var(--line);
    border-radius: 6px;
    padding: 0.65rem 0.8rem;
  }
  .box p {
    margin: 0;
    font-size: 0.88rem;
    overflow-wrap: anywhere;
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
    .grid {
      grid-template-columns: 1fr;
    }
  }
</style>
