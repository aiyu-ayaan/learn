<script lang="ts">
  // Drawing of http.Client connection reuse vs leaked connection when Body.Close is skipped.
  type CaseId = 'closed' | 'leaked' | 'timeout';
  let active = $state<CaseId>('closed');

  const cases: Record<CaseId, { label: string; conn1: string; conn2: string; pool: string; say: string }> = {
    closed: {
      label: 'Read + Body.Close()',
      conn1: 'Request 1 -> drained -> idle',
      conn2: 'Request 2 -> reuses conn #1',
      pool: '1 TCP socket open, pooled',
      say: 'Reading the body to EOF and calling resp.Body.Close() returns the TCP connection to the idle pool for the next request.',
    },
    leaked: {
      label: 'Forgot Body.Close()',
      conn1: 'Request 1 -> body still open',
      conn2: 'Request 2 -> opens new conn #2',
      pool: '2 TCP sockets open (conn #1 leaked)',
      say: 'Without resp.Body.Close(), the Transport cannot reuse conn #1, so every request opens a fresh TCP connection.',
    },
    timeout: {
      label: 'Client.Timeout exceeded',
      conn1: 'Request 1 -> cancelled at 50ms',
      conn2: 'Returns context deadline exceeded',
      pool: 'Request aborted cleanly',
      say: 'Client.Timeout covers the entire call: dial, headers, and reading the body. Exceeding it aborts the request.',
    },
  };

  const cur = $derived(cases[active]);
</script>

<div class="board">
  <div class="row" role="group" aria-label="Client behaviour">
    {#each Object.entries(cases) as [id, c]}
      <button type="button" aria-pressed={active === id} onclick={() => (active = id as CaseId)}>
        {c.label}
      </button>
    {/each}
  </div>

  <div class="diagram">
    <div class="box">
      <p class="label">Connection #1</p>
      <p class="mono val" class:paper={active === 'closed'}>{cur.conn1}</p>
    </div>
    <div class="box">
      <p class="label">Next step</p>
      <p class="mono val" class:paper={active === 'closed'}>{cur.conn2}</p>
    </div>
    <div class="box">
      <p class="label">Pool state</p>
      <p class="mono val">{cur.pool}</p>
    </div>
  </div>

  <p class="say" aria-live="polite">{cur.say}</p>
</div>

<style>
  .diagram {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(13rem, 1fr));
    gap: 0.75rem;
  }
  .label {
    color: var(--soft);
    font-size: 0.9rem;
    margin-bottom: 0.35rem;
  }
  .val {
    padding: 0.6rem 0.75rem;
    border: 1.5px solid var(--line);
    border-radius: var(--radius-s);
  }
</style>
