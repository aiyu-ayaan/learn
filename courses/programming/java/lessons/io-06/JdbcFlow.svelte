<script lang="ts">
  const steps = [
    {
      name: '1. Connection',
      code: 'try (Connection conn = DriverManager.getConnection(url)) { ... }',
      detail: 'DriverManager picks a JDBC driver JAR from the classpath and opens one database session.',
      box: 'Connection (autoCommit = true by default)',
    },
    {
      name: '2. Parameters (?)',
      code: 'PreparedStatement ps = conn.prepareStatement("UPDATE accounts SET balance = balance - ? WHERE name = ?");\nps.setLong(1, cents);\nps.setString(2, from);',
      detail: 'Placeholders (?) keep SQL syntax separate from user data. The database never treats parameter text as SQL commands.',
      box: 'SQL template + bound values (1 -> 500, 2 -> "ada")',
    },
    {
      name: '3. Transaction',
      code: 'conn.setAutoCommit(false);\n// debit + credit\nconn.commit(); // or conn.rollback() in catch',
      detail: 'With autoCommit false, both updates succeed together on commit(), or both vanish on rollback().',
      box: 'Atomic unit: debit + credit -> commit() or rollback()',
    },
  ] as const;

  let s = $state(0);
  const current = $derived(steps[s]);
</script>

<div class="board">
  <div class="row" role="group" aria-label="JDBC stage">
    {#each steps as item, i}
      <button type="button" aria-pressed={s === i} onclick={() => (s = i)}>
        {item.name}
      </button>
    {/each}
  </div>

  <div class="diagram" aria-live="polite">
    <div class="node" class:active={s === 0}>DriverManager → Connection</div>
    <div class="arrow" aria-hidden="true">→</div>
    <div class="node" class:active={s === 1}>PreparedStatement (?)</div>
    <div class="arrow" aria-hidden="true">→</div>
    <div class="node" class:active={s === 2}>commit() / rollback()</div>
  </div>

  <pre>{current.code}</pre>
  <div class="paper mono box" aria-live="polite">{current.box}</div>
  <p class="say" aria-live="polite">{current.detail}</p>
</div>

<style>
  .diagram {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.45rem;
  }
  .node {
    padding: 0.4rem 0.65rem;
    border-radius: 5px;
    background: var(--panel);
    font-size: 0.85rem;
  }
  .node.active {
    outline: 2px solid var(--focus);
    background: var(--raised);
  }
  .arrow {
    color: var(--soft);
  }
  .box {
    padding: 0.35rem 0.65rem;
    border-radius: 5px;
    background: #fff;
    color: #17181b;
    font-size: 0.85rem;
  }
</style>
