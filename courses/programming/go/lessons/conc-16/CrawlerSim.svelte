<script lang="ts">
  // Interactive bounded web crawler simulator: semaphore limit, context cancellation, no leaked goroutines.
  let limit = $state(2);
  let active = $state<string[]>([]);
  let queue = $state<string[]>(['a', 'b', 'c', 'd']);
  let done = $state<string[]>([]);
  let cancelled = $state(false);
  let say = $state('4 URLs queued, concurrency limit 2. Start fetches or cancel the context.');

  function setLimit(n: number) {
    limit = n;
    reset();
  }

  function startNext() {
    if (cancelled || queue.length === 0 || active.length >= limit) return;
    const [next, ...rest] = queue;
    queue = rest;
    active = [...active, next];
    say = `Acquired semaphore slot (${active.length}/${limit}) and started fetching "${next}".`;
  }

  function finishOne() {
    if (active.length === 0) return;
    const [first, ...rest] = active;
    active = rest;
    done = [...done, first];
    say = `Finished "${first}", released semaphore slot (${active.length}/${limit} in flight).`;
  }

  function cancelCtx() {
    cancelled = true;
    const dropped = queue.length;
    queue = [];
    say = `Context cancelled! ${dropped} waiting goroutines exited via <-ctx.Done() without leaking.`;
  }

  function reset() {
    active = [];
    queue = ['a', 'b', 'c', 'd'];
    done = [];
    cancelled = false;
    say = `4 URLs queued, concurrency limit ${limit}. Start fetches or cancel the context.`;
  }
</script>

<div class="board">
  <div class="row" role="group" aria-label="Concurrency limit">
    {#each [1, 2, 3] as n}
      <button type="button" class="mono" aria-pressed={limit === n} onclick={() => setLimit(n)}>limit {n}</button>
    {/each}
    <button type="button" onclick={reset}>Reset</button>
  </div>

  <div class="row">
    <button type="button" disabled={cancelled || queue.length === 0 || active.length >= limit} onclick={startNext}>
      Acquire slot + fetch
    </button>
    <button type="button" disabled={active.length === 0} onclick={finishOne}>
      Finish active fetch
    </button>
    <button type="button" disabled={cancelled} onclick={cancelCtx}>
      Cancel context
    </button>
  </div>

  <div class="grid">
    <div class="box">
      <span class="name mono">waiting for slot</span>
      <span class="mono val" aria-live="polite">{queue.length ? queue.join(', ') : 'none'}</span>
    </div>
    <div class="box">
      <span class="name mono">in flight ({active.length}/{limit})</span>
      <span class="mono val" aria-live="polite">{active.length ? active.join(', ') : 'none'}</span>
    </div>
    <div class="box">
      <span class="name mono">collected</span>
      <span class="mono val" aria-live="polite">{done.length ? done.join(', ') : 'none'}</span>
    </div>
  </div>

  <p class="say" aria-live="polite">{say}</p>
</div>

<style>
  .grid { display: grid; gap: 0.75rem; grid-template-columns: repeat(auto-fit, minmax(11rem, 1fr)); }
  .box { border: 1.5px solid var(--line); border-radius: var(--radius-s); padding: 0.65rem 0.9rem; display: grid; gap: 0.35rem; }
  .name { color: var(--soft); font-size: 0.85rem; }
  .val { font-weight: 700; }
  button:disabled { opacity: 0.45; cursor: default; }
</style>
