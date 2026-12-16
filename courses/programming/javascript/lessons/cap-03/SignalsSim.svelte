<script lang="ts">
  let count = $state(1);
  let runs = $state(1);
  let logs = $state<string[]>(['render: count=1, doubled=2']);
  let say = $state('effect() ran once on startup and subscribed to count.get().');

  const doubled = $derived(count * 2);

  function setCount(next: number) {
    if (Object.is(count, next)) {
      say = `count.set(${next}) skipped: value is already ${count} (Object.is check).`;
      return;
    }
    count = next;
    runs += 1;
    const line = `render: count=${count}, doubled=${count * 2}`;
    logs = [...logs.slice(-3), line];
    say = `count changed to ${count}. Subscribers re-ran (effect run #${runs}).`;
  }
</script>

<div class="board">
  <div class="row">
    <button type="button" onclick={() => setCount(count + 1)}>count.set(count + 1)</button>
    <button type="button" onclick={() => setCount(count)}>count.set({count}) (same)</button>
    <button type="button" onclick={() => setCount(1)} disabled={count === 1}>Reset to 1</button>
  </div>

  <div class="grid" role="region" aria-label="Signals reactivity simulator">
    <div class="paper card mono">
      <span class="label-dark">Signal: count</span>
      <strong>{count}</strong>
      <span class="soft-dark">subscribers: [renderEffect]</span>
    </div>

    <div class="card mono">
      <span class="label">Derived: doubled()</span>
      <strong>{doubled}</strong>
    </div>

    <div class="card mono">
      <span class="label">Effect log (runs: {runs})</span>
      {#each logs as line}
        <span>{line}</span>
      {/each}
    </div>
  </div>

  <p class="say" aria-live="polite">{say}</p>
</div>

<style>
  .grid {
    display: grid;
    gap: 0.55rem;
  }
  .card {
    display: grid;
    gap: 0.25rem;
    padding: 0.55rem 0.75rem;
    border-radius: var(--radius-s);
    border: 1.5px solid var(--line);
    background: var(--panel);
    font-size: 0.9rem;
    overflow-wrap: anywhere;
  }
  .paper.card {
    background: var(--paper);
    color: var(--paper-ink);
    border-color: var(--paper);
  }
  .label {
    color: var(--soft);
    font-size: 0.78rem;
  }
  .label-dark,
  .soft-dark {
    font-size: 0.78rem;
    opacity: 0.75;
  }
</style>
