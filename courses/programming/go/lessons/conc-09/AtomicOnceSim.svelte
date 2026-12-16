<script lang="ts">
  // Interactive simulator for sync.Once and atomic.Int64 across 3 goroutines.
  let initDone = $state(false);
  let initRuns = $state(0);
  let count = $state(0);
  let workers = $state([
    { id: 1, ranOnce: false, added: false },
    { id: 2, ranOnce: false, added: false },
    { id: 3, ranOnce: false, added: false },
  ]);
  let say = $state('Three goroutines share one sync.Once and one atomic.Int64.');

  function stepWorker(id: number) {
    workers = workers.map((w) => {
      if (w.id !== id) return w;
      if (!w.ranOnce) {
        if (!initDone) {
          initDone = true;
          initRuns += 1;
          say = `G${id} called once.Do(f) first: f ran (initRuns = 1).`;
        } else {
          say = `G${id} called once.Do(f): already done, so f was skipped (blocked until G1 finished f if concurrent).`;
        }
        return { ...w, ranOnce: true };
      }
      if (!w.added) {
        count += 1;
        say = `G${id} called count.Add(1) atomically. count is now ${count}.`;
        return { ...w, added: true };
      }
      return w;
    });
  }

  function reset() {
    initDone = false;
    initRuns = 0;
    count = 0;
    workers = [
      { id: 1, ranOnce: false, added: false },
      { id: 2, ranOnce: false, added: false },
      { id: 3, ranOnce: false, added: false },
    ];
    say = 'Three goroutines share one sync.Once and one atomic.Int64.';
  }
</script>

<div class="board">
  <div class="row">
    {#each workers as w (w.id)}
      <button type="button" class="mono" disabled={w.added} onclick={() => stepWorker(w.id)}>
        Step G{w.id}: {!w.ranOnce ? 'once.Do(f)' : !w.added ? 'count.Add(1)' : 'done'}
      </button>
    {/each}
    <button type="button" onclick={reset}>Reset</button>
  </div>

  <div class="facts row mono" aria-live="polite">
    <span>initRuns: <strong class="paper cell">{initRuns}</strong></span>
    <span>count: <strong class="paper cell">{count}</strong></span>
  </div>

  <p class="say" aria-live="polite">{say}</p>
</div>

<style>
  .facts { gap: 1.5rem; }
  .cell { display: inline-grid; place-items: center; min-width: 2.2rem; padding: 0.1rem 0.5rem; border-radius: var(--radius-s); }
  button:disabled { opacity: 0.45; cursor: default; }
</style>
