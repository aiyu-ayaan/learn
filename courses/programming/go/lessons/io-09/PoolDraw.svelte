<script lang="ts">
  // Drawing of sql.DB pool, pinned connection during BeginTx, and parameterized queries.
  type CaseId = 'pool' | 'commit' | 'rollback';
  let active = $state<CaseId>('commit');

  const cases: Record<CaseId, { label: string; pool: string; tx: string; outcome: string; say: string }> = {
    pool: {
      label: 'Query on *sql.DB',
      pool: '3 idle -> borrows 1 -> returns after Rows.Close()',
      tx: 'None (each query may use any idle conn)',
      outcome: 'Safe for concurrent goroutines',
      say: '*sql.DB is a thread-safe pool, not a single connection. Each query borrows a connection and returns it when Rows.Close() runs.',
    },
    commit: {
      label: 'BeginTx -> Commit()',
      pool: 'Pins conn #2 until Commit()',
      tx: 'tx.ExecContext(...) -> tx.Commit()',
      outcome: 'defer tx.Rollback() sees ErrTxDone (no-op)',
      say: 'BeginTx pins one connection to the transaction. After Commit() succeeds, defer tx.Rollback() does nothing.',
    },
    rollback: {
      label: 'BeginTx -> early error',
      pool: 'Pins conn #2 until Rollback()',
      tx: 'tx.ExecContext(...) fails -> returns err',
      outcome: 'defer tx.Rollback() undoes changes & frees conn',
      say: 'If any step returns before Commit(), defer tx.Rollback() rolls back the transaction and returns conn #2 to the pool.',
    },
  };

  const cur = $derived(cases[active]);
</script>

<div class="board">
  <div class="row" role="group" aria-label="Database operation">
    {#each Object.entries(cases) as [id, c]}
      <button type="button" aria-pressed={active === id} onclick={() => (active = id as CaseId)}>
        {c.label}
      </button>
    {/each}
  </div>

  <div class="diagram">
    <div>
      <p class="label">*sql.DB pool</p>
      <p class="mono box">{cur.pool}</p>
    </div>
    <div>
      <p class="label">Transaction</p>
      <p class="mono box" class:paper={active !== 'pool'}>{cur.tx}</p>
    </div>
    <div>
      <p class="label">Result</p>
      <p class="mono box">{cur.outcome}</p>
    </div>
  </div>

  <p class="say" aria-live="polite">{cur.say}</p>
</div>

<style>
  .diagram {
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
