<script lang="ts">
  // Results from real runs with rustc 1.100.1 (edition 2024):
  // size_of::<Arc<String>>() == 8; Arc::strong_count, Arc::clone, Arc::get_mut, and drop.
  let owners = $state<string[]>(['main']);
  let nextWorker = $state(1);
  let value = $state(10);
  let freed = $state(false);
  let lastCall = $state('let mut shared = Arc::new(10);');
  let lastResult = $state('strong_count = 1');
  let say = $state('One heap block holds the atomic strong count and the value 10. Each Arc is an 8-byte pointer to that block.');

  const count = $derived(owners.length);

  function reset() {
    owners = ['main'];
    nextWorker = 1;
    value = 10;
    freed = false;
    lastCall = 'let mut shared = Arc::new(10);';
    lastResult = 'strong_count = 1';
    say = 'Reset to one owner (main) pointing at the shared heap allocation.';
  }

  function cloneArc() {
    if (freed) return;
    if (owners.length >= 4) {
      lastCall = 'Arc::clone(&shared)';
      lastResult = `strong_count = ${owners.length}`;
      say = 'Four owners is the cap for this simulator. Drop an owner to watch the atomic count fall.';
      return;
    }
    const label = `worker ${nextWorker}`;
    nextWorker += 1;
    owners = [...owners, label];
    lastCall = `let handle = Arc::clone(&shared); // moved to ${label}`;
    lastResult = `strong_count = ${owners.length}`;
    say = `Arc::clone copied only the 8-byte pointer and atomically incremented the strong count to ${owners.length}. The value ${value} was not copied.`;
  }

  function tryGetMut() {
    if (freed) return;
    lastCall = 'Arc::get_mut(&mut shared)';
    if (owners.length === 1) {
      value += 5;
      lastResult = `Some(&mut ${value})`;
      say = `Only one Arc exists (strong_count == 1), so no other thread can read the value. Arc::get_mut succeeds and adds 5 (now ${value}).`;
    } else {
      lastResult = 'None';
      say = `strong_count is ${owners.length}, so another thread may be reading the same allocation. Arc::get_mut returns None; use Arc<Mutex<T>> to mutate while shared.`;
    }
  }

  function dropWorker() {
    const idx = owners.findIndex((o) => o !== 'main');
    if (idx === -1) return;
    const dropped = owners[idx];
    owners = owners.filter((_, i) => i !== idx);
    lastCall = `drop(${dropped});`;
    lastResult = `strong_count = ${owners.length}`;
    say = `${dropped} finished and dropped its Arc. The atomic strong count dropped to ${owners.length}; the heap value stays alive.`;
  }

  function dropMain() {
    const idx = owners.indexOf('main');
    if (idx === -1) return;
    owners = owners.filter((_, i) => i !== idx);
    lastCall = 'drop(shared); // main';
    if (owners.length === 0) {
      freed = true;
      lastResult = 'strong_count = 0 (freed)';
      say = 'The last Arc dropped. The atomic strong count hit 0, so the inner value and heap block were freed.';
    } else {
      lastResult = `strong_count = ${owners.length}`;
      say = `main dropped its Arc, but ${owners.length} worker${owners.length === 1 ? '' : 's'} still own clones. The heap block stays alive until the last worker drops it.`;
    }
  }

  function dropLastWorker() {
    if (owners.length === 0 || owners.includes('main')) return;
    const dropped = owners[0];
    owners = owners.slice(1);
    lastCall = `drop(${dropped});`;
    if (owners.length === 0) {
      freed = true;
      lastResult = 'strong_count = 0 (freed)';
      say = `${dropped} was the final owner. The atomic count reached 0 and freed the heap allocation.`;
    } else {
      lastResult = `strong_count = ${owners.length}`;
      say = `${dropped} dropped its Arc. ${owners.length} owner${owners.length === 1 ? '' : 's'} left.`;
    }
  }
</script>

<div class="board">
  <p>Clone an <code>Arc&lt;i32&gt;</code> for worker threads, test <code>Arc::get_mut</code>, and drop owners in any order.</p>

  <div class="grid" aria-live="polite">
    <div class="owners">
      <span class="label">Thread owners (8-byte pointers)</span>
      {#if owners.length === 0}
        <span class="empty mono">none</span>
      {:else}
        <div class="tags">
          {#each owners as owner}
            <span class="owner mono" class:main={owner === 'main'}>{owner}</span>
          {/each}
        </div>
      {/if}
    </div>

    <div class="heap" class:freed>
      <span class="label">Shared heap allocation</span>
      {#if freed}
        <span class="mono freed-note">freed (atomic strong = 0)</span>
      {:else}
        <div class="fields">
          <span class="field mono">atomic strong: <b>{count}</b></span>
          <span class="field mono">value: <b>{value}</b></span>
        </div>
      {/if}
    </div>
  </div>

  <div class="row" role="group" aria-label="Arc actions">
    <button type="button" class="mono" onclick={cloneArc} disabled={freed || count >= 4}>Arc::clone</button>
    <button type="button" class="mono" onclick={tryGetMut} disabled={freed || !owners.includes('main')}>Arc::get_mut (+5)</button>
    <button type="button" class="mono" onclick={dropWorker} disabled={!owners.some((o) => o !== 'main')}>drop(worker)</button>
    {#if owners.includes('main')}
      <button type="button" class="mono" onclick={dropMain}>drop(main)</button>
    {:else if owners.length > 0}
      <button type="button" class="mono" onclick={dropLastWorker}>drop next worker</button>
    {/if}
    <button type="button" onclick={reset}>Reset</button>
  </div>

  <div class="out" aria-live="polite">
    <span class="mono call">{lastCall}</span>
    <span class="mono res">{lastResult}</span>
  </div>
  <p class="say" aria-live="polite">{say}</p>
</div>

<style>
  .grid {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    gap: 0.75rem;
  }
  .owners, .heap {
    background: var(--panel);
    border: 1.5px solid var(--line);
    border-radius: var(--radius-s);
    padding: 0.75rem;
    display: grid;
    gap: 0.45rem;
    align-content: start;
  }
  .heap { border-color: var(--good); }
  .heap.freed { border-style: dashed; border-color: var(--off); background: transparent; }
  .label { color: var(--soft); font-size: 0.85rem; }
  .tags, .fields { display: flex; flex-wrap: wrap; gap: 0.4rem; }
  .owner {
    padding: 0.25rem 0.55rem;
    border-radius: 5px;
    background: var(--raised);
    border: 1px solid var(--line);
    font-size: 0.9rem;
    font-weight: 700;
  }
  .owner.main { border-color: var(--shared-on-mat); }
  .field {
    padding: 0.25rem 0.55rem;
    border-radius: 5px;
    background: var(--raised);
    border: 1px solid var(--line);
    font-size: 0.9rem;
  }
  .empty, .freed-note { color: var(--off); font-size: 0.9rem; }
  .out {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem 1rem;
    padding: 0.6rem 0.75rem;
    border-radius: var(--radius-s);
    background: var(--panel);
    border: 1px solid var(--line);
  }
  .call { color: var(--soft); }
  .res { color: var(--good); font-weight: 700; }
  button:disabled { opacity: 0.45; cursor: not-allowed; }
  @media (max-width: 38rem) {
    .grid { grid-template-columns: minmax(0, 1fr); }
  }
</style>
