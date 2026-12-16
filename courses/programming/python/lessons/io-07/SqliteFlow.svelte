<script lang="ts">
  interface Stage {
    label: string;
    sql: string;
    params: string;
    effect: string;
    say: string;
  }

  const stages: Stage[] = [
    {
      label: 'Parameterised INSERT',
      sql: 'INSERT INTO items (name, qty) VALUES (?, ?)',
      params: '("apple", 3)',
      effect: 'SQLite binds "apple" and 3 as data values, never as SQL code.',
      say: 'Placeholders (?) keep user text separate from SQL syntax, preventing SQL injection and quoting bugs.',
    },
    {
      label: 'SELECT + fetchall()',
      sql: 'SELECT name, qty FROM items WHERE qty > ?',
      params: '(2,)',
      effect: '[("apple", 3), ("pear", 12)]',
      say: 'Notice the trailing comma in (2,): a 1-item parameter sequence must still be a tuple or list.',
    },
    {
      label: 'with conn: transaction',
      sql: 'with conn:\n    conn.execute(...)',
      params: 'commit on exit / rollback on error',
      effect: 'All writes succeed together, or none are saved.',
      say: 'Using the connection as a context manager commits the transaction when the block ends cleanly and rolls back if an exception is raised.',
    },
  ];

  let at = $state(0);
  const current = $derived(stages[at]);
</script>

<div class="board">
  <div class="row">
    {#each stages as s, i}
      <button type="button" class="mono" aria-pressed={at === i} onclick={() => (at = i)}>
        {s.label}
      </button>
    {/each}
  </div>

  <div class="grid">
    <div class="box">
      <span class="lbl">SQL statement</span>
      <pre class="mono">{current.sql}</pre>
    </div>
    <div class="box">
      <span class="lbl">Parameters / transaction</span>
      <pre class="mono">{current.params}</pre>
    </div>
  </div>

  <div class="paper-card">
    <span class="paper-lbl">Result in SQLite</span>
    <p class="mono">{current.effect}</p>
  </div>

  <p class="say" aria-live="polite">{current.say}</p>
</div>

<style>
  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(13rem, 1fr));
    gap: 0.65rem;
  }
  .box {
    border: 1.5px solid var(--line);
    border-radius: 6px;
    padding: 0.65rem 0.8rem;
  }
  .lbl {
    display: block;
    font-size: 0.8rem;
    color: var(--soft);
    margin-bottom: 0.25rem;
  }
  pre {
    margin: 0;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
  }
  .paper-card {
    background: var(--paper);
    color: var(--paper-ink);
    border-radius: 6px;
    padding: 0.65rem 0.8rem;
  }
  .paper-lbl {
    display: block;
    font-size: 0.8rem;
    opacity: 0.75;
    margin-bottom: 0.2rem;
  }
  .paper-card p {
    margin: 0;
    font-weight: 700;
  }
</style>
