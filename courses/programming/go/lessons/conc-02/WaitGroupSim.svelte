<script lang="ts">
  // Interactive WaitGroup counter showing Add, Done, and Wait blocking/unblocking.
  let counter = $state(0);
  let waiting = $state(false);
  let finished = $state(false);
  let nextId = $state(1);
  let workers = $state<{ id: number; done: boolean }[]>([]);
  let say = $state('Counter starts at 0. Add a worker before starting its goroutine.');

  function addWorker() {
    if (finished) return;
    const id = nextId;
    nextId += 1;
    counter += 1;
    workers = [...workers, { id, done: false }];
    say = `wg.Add(1) raised the counter to ${counter}, and worker ${id} started.`;
  }

  function finishWorker(id: number) {
    workers = workers.map((w) => (w.id === id ? { ...w, done: true } : w));
    counter -= 1;
    if (waiting && counter === 0) {
      waiting = false;
      finished = true;
      say = `Worker ${id} called wg.Done(). Counter hit 0, so wg.Wait() returned.`;
    } else {
      say = `Worker ${id} called wg.Done(). Counter is now ${counter}.`;
    }
  }

  function callWait() {
    if (counter === 0) {
      finished = true;
      waiting = false;
      say = 'Counter is already 0, so wg.Wait() returned immediately.';
    } else {
      waiting = true;
      say = `main called wg.Wait() and is blocked until the counter reaches 0 (${counter} left).`;
    }
  }

  function reset() {
    counter = 0;
    waiting = false;
    finished = false;
    nextId = 1;
    workers = [];
    say = 'Counter starts at 0. Add a worker before starting its goroutine.';
  }
</script>

<div class="board">
  <div class="row">
    <button type="button" class="mono" disabled={waiting || finished} onclick={addWorker}>wg.Add(1) + go worker</button>
    <button type="button" class="mono" disabled={waiting || finished} onclick={callWait}>wg.Wait()</button>
    <button type="button" onclick={reset}>Reset</button>
  </div>

  <div class="status">
    <div class="box">
      <span class="label">WaitGroup counter</span>
      <span class="paper cell mono" aria-live="polite">{counter}</span>
    </div>
    <div class="box">
      <span class="label">main goroutine</span>
      <span class="mono state" aria-live="polite">
        {#if finished}resumed ("all done"){:else if waiting}blocked in wg.Wait(){:else}running{/if}
      </span>
    </div>
  </div>

  <div class="workers">
    {#if workers.length === 0}
      <p class="empty">No workers started yet.</p>
    {:else}
      {#each workers as w (w.id)}
        <div class="worker">
          <span class="mono">worker {w.id}: {w.done ? 'done' : 'running'}</span>
          <button type="button" class="mono" disabled={w.done} onclick={() => finishWorker(w.id)}>wg.Done()</button>
        </div>
      {/each}
    {/if}
  </div>

  <p class="say" aria-live="polite">{say}</p>
</div>

<style>
  .status { display: flex; flex-wrap: wrap; gap: 1rem; align-items: center; }
  .box { display: grid; gap: 0.35rem; }
  .label { color: var(--soft); font-size: 0.9rem; }
  .cell { display: grid; place-items: center; width: 3rem; height: 2.5rem; border-radius: var(--radius-s); font-size: 1.2rem; }
  .state { font-weight: 700; }
  .workers { display: grid; gap: 0.5rem; }
  .worker { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.5rem; border: 1.5px solid var(--line); border-radius: var(--radius-s); padding: 0.5rem 0.85rem; }
  .empty { color: var(--soft); }
  button:disabled { opacity: 0.45; cursor: default; }
</style>
