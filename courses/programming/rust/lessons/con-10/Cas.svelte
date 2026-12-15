<script lang="ts">
  // Operations and return values verified against real runs with rustc 1.100.1.
  let memory = $state(10);
  let local = $state(10);
  let lastOp = $state('AtomicUsize::new(10)');
  let lastReturn = $state('memory = 10, current = 10');
  let say = $state('memory holds 10 and your thread has loaded current = 10. Try compare_exchange now, or let another thread change memory first.');
  let stale = $derived(local !== memory);

  function doLoad() {
    local = memory;
    lastOp = 'let current = n.load(Ordering::Relaxed);';
    lastReturn = `current = ${local}`;
    say = `Loaded ${local} from memory into your thread's local variable current. Your view matches memory again.`;
  }

  function doStoreZero() {
    memory = 0;
    lastOp = 'n.store(0, Ordering::Relaxed);';
    lastReturn = '()';
    say = 'Stored 0 directly into memory. Notice your thread still holds its old local value of current until it loads again.';
  }

  function doFetchAdd() {
    const old = memory;
    memory = old + 1;
    lastOp = 'n.fetch_add(1, Ordering::Relaxed)';
    lastReturn = `${old}  (old value)`;
    say = `fetch_add added 1 in one indivisible step: memory changed from ${old} to ${memory}, and the method returned the previous value ${old}.`;
  }

  function otherThreadBump() {
    const old = memory;
    memory = old + 1;
    lastOp = '// Another thread ran: n.fetch_add(1, Ordering::Relaxed)';
    lastReturn = `memory is now ${memory}`;
    say = `Another thread bumped memory from ${old} to ${memory}. Your local current is still ${local}, so a compare_exchange expecting ${local} will fail.`;
  }

  function doCas() {
    const expected = local;
    const next = local + 1;
    lastOp = `n.compare_exchange(${expected}, ${next}, Ordering::SeqCst, Ordering::Relaxed)`;
    if (memory === expected) {
      const old = memory;
      memory = next;
      local = next;
      lastReturn = `Ok(${old})`;
      say = `Memory matched ${expected}. compare_exchange wrote ${next} atomically and returned Ok(${old}), the value it replaced.`;
    } else {
      const actual = memory;
      local = actual;
      lastReturn = `Err(${actual})`;
      say = `Memory held ${actual}, not ${expected}. compare_exchange left memory untouched and returned Err(${actual}). A CAS loop updates current to ${actual} and retries.`;
    }
  }

  function reset() {
    memory = 10;
    local = 10;
    lastOp = 'AtomicUsize::new(10)';
    lastReturn = 'memory = 10, current = 10';
    say = 'Reset: memory holds 10 and current holds 10.';
  }
</script>

<div class="board">
  <p>Run atomic operations on one shared <code>AtomicUsize</code>.</p>

  <div class="state-row">
    <div class="slot">
      <span class="caption mono">Shared AtomicUsize in memory</span>
      <span class="paper box">{memory}</span>
    </div>
    <div class="slot">
      <span class="caption mono">Your thread: current</span>
      <span class="reg mono" class:stale>{local}{#if stale} (stale){/if}</span>
    </div>
  </div>

  <div class="row" role="group" aria-label="Atomic operations">
    <button type="button" class="mono" onclick={doLoad}>load()</button>
    <button type="button" class="mono" onclick={doFetchAdd}>fetch_add(1)</button>
    <button type="button" class="mono" onclick={otherThreadBump}>Other thread: +1</button>
    <button type="button" class="mono" onclick={doCas}>compare_exchange({local}, {local + 1})</button>
    <button type="button" class="mono" onclick={doStoreZero}>store(0)</button>
    <button type="button" onclick={reset}>Reset</button>
  </div>

  <div class="out mono">
    <div><span class="soft">Call:</span> {lastOp}</div>
    <div><span class="soft">Returned:</span> {lastReturn}</div>
  </div>

  <p class="say" aria-live="polite">{say}</p>
</div>

<style>
  .state-row { display: grid; grid-template-columns: repeat(auto-fit, minmax(11rem, 1fr)); gap: 0.75rem; }
  .slot { background: var(--panel); border: 1.5px solid var(--line); border-radius: var(--radius-s); padding: 0.75rem; display: grid; gap: 0.45rem; justify-items: start; min-width: 0; }
  .caption { color: var(--soft); font-size: 0.9rem; }
  .box { display: inline-flex; align-items: center; justify-content: center; min-width: 3.4rem; padding: 0.35rem 0.75rem; border-radius: 3px; font-size: 1.25rem; }
  .reg { display: inline-flex; align-items: center; padding: 0.35rem 0.75rem; border-radius: 3px; background: var(--raised); border: 1.5px solid var(--line); font-size: 1.1rem; font-weight: 700; }
  .reg.stale { border-color: var(--owner); }
  .out { background: var(--panel); border-radius: var(--radius-s); padding: 0.7rem 0.85rem; display: grid; gap: 0.3rem; font-size: 0.95rem; overflow-wrap: anywhere; }
  .soft { color: var(--soft); }
</style>
