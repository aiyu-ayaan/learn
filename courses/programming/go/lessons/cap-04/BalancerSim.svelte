<script lang="ts">
  // Interactive round-robin + health check simulator for cap-04.
  interface Backend {
    name: string;
    alive: boolean;
    hits: number;
  }

  let backends = $state<Backend[]>([
    { name: 'Backend 1', alive: true, hits: 0 },
    { name: 'Backend 2', alive: true, hits: 0 },
    { name: 'Backend 3', alive: true, hits: 0 },
  ]);
  let cursor = $state(0);
  let say = $state('All 3 backends are healthy. Send requests to watch round-robin routing.');

  function toggleHealth(idx: number) {
    backends = backends.map((b, i) => (i === idx ? { ...b, alive: !b.alive } : b));
    const b = backends[idx];
    say = `${b.name} marked ${b.alive ? 'healthy (200 OK)' : 'unhealthy (500 on /health)'}.`;
  }

  function sendRequest() {
    const n = backends.length;
    const start = cursor;
    cursor += 1;
    for (let i = 0; i < n; i += 1) {
      const idx = (start + i) % n;
      if (backends[idx].alive) {
        backends = backends.map((b, j) => (j === idx ? { ...b, hits: b.hits + 1 } : b));
        say = `Request routed to ${backends[idx].name} (total hits: ${backends[idx].hits}).`;
        return;
      }
    }
    say = '503 Service Unavailable: no healthy backend available.';
  }

  function reset() {
    backends = [
      { name: 'Backend 1', alive: true, hits: 0 },
      { name: 'Backend 2', alive: true, hits: 0 },
      { name: 'Backend 3', alive: true, hits: 0 },
    ];
    cursor = 0;
    say = 'Reset all backends to healthy with 0 hits.';
  }
</script>

<div class="board">
  <div class="row" role="group" aria-label="Load balancer controls">
    <button type="button" onclick={sendRequest}>Send HTTP request</button>
    {#each backends as b, i}
      <button type="button" aria-pressed={!b.alive} onclick={() => toggleHealth(i)}>
        {b.name}: {b.alive ? 'Healthy' : 'Down'}
      </button>
    {/each}
    <button type="button" onclick={reset}>Reset</button>
  </div>

  <div class="nodes">
    {#each backends as b}
      <div class="node" class:down={!b.alive}>
        <span class="paper mono tag">{b.name}</span>
        <span class="mono state">{b.alive ? '200 OK' : 'DOWN'}</span>
        <span class="mono hits">{b.hits} requests</span>
      </div>
    {/each}
  </div>

  <p class="say" aria-live="polite">{say}</p>
</div>

<style>
  .nodes { display: grid; gap: 0.75rem; grid-template-columns: repeat(auto-fit, minmax(11rem, 1fr)); }
  .node { border: 1.5px solid var(--good); border-radius: var(--radius-s); padding: 0.75rem; display: grid; gap: 0.35rem; }
  .node.down { border-color: var(--mut-on-mat); opacity: 0.6; }
  .tag { padding: 0.2rem 0.5rem; border-radius: 4px; width: fit-content; font-size: 0.85rem; }
  .state { font-size: 0.85rem; color: var(--soft); }
  .hits { font-size: 0.9rem; }
</style>
