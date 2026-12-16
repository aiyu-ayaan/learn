<script lang="ts">
  const counts = [1, 3, 10, 50] as const;
  let n = $state<number>(3);
  let mode = $state<'nplus1' | 'batch'>('nplus1');

  const totalQueries = $derived(mode === 'nplus1' ? 1 + n : 2);
  const previewRows = $derived(Math.min(n, 3));
</script>

<div class="board">
  <div class="row" role="group" aria-label="Number of orders">
    {#each counts as c}
      <button type="button" class="mono" aria-pressed={n === c} onclick={() => (n = c)}>
        {c} {c === 1 ? 'order' : 'orders'}
      </button>
    {/each}
  </div>

  <div class="row" role="group" aria-label="Query strategy">
    <button type="button" aria-pressed={mode === 'nplus1'} onclick={() => (mode = 'nplus1')}>
      Loop (N+1)
    </button>
    <button type="button" aria-pressed={mode === 'batch'} onclick={() => (mode = 'batch')}>
      Batch IN (...)
    </button>
  </div>

  <div class="log mono" aria-live="polite">
    <div>SQL #1: SELECT id, customer FROM orders</div>
    {#if mode === 'nplus1'}
      {#each Array.from({ length: previewRows }, (_, i) => i + 1) as id}
        <div>SQL #{id + 1}: SELECT order_id, name FROM items WHERE order_id = {id}</div>
      {/each}
      {#if n > 3}
        <div class="soft">... ({n - 3} more per-order queries)</div>
      {/if}
    {:else}
      <div>SQL #2: SELECT order_id, name FROM items WHERE order_id IN (1{n > 1 ? `, ..., ${n}` : ''})</div>
    {/if}
  </div>

  <p aria-live="polite">
    Total database round-trips: <b class="mono paper">{totalQueries}</b>
  </p>

  <p class="say" aria-live="polite">
    {mode === 'nplus1'
      ? `Loading ${n} orders triggers 1 query for orders plus ${n} queries for items = ${totalQueries} round-trips.`
      : `Loading ${n} orders takes 2 queries total, no matter how large N grows.`}
  </p>
</div>

<style>
  .log {
    border: 1.5px solid var(--line);
    border-radius: 6px;
    padding: 0.65rem 0.8rem;
    font-size: 0.9rem;
    line-height: 1.55;
    overflow-wrap: anywhere;
  }
  .soft {
    color: var(--soft);
  }
  .paper {
    padding: 0.25rem 0.6rem;
  }
</style>
