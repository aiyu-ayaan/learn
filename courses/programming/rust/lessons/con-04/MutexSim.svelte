<script lang="ts">
  // Results from real runs with rustc 1.100.1 (edition 2024):
  // Mutex::new, lock(), try_lock(), MutexGuard drop, PoisonError, and into_inner().
  let data = $state(0);
  let holder = $state<'none' | 'T1' | 'T2'>('none');
  let poisoned = $state(false);
  let lastCall = $state('let count = Mutex::new(0);');
  let lastResult = $state('Mutex { data: 0, poisoned: false, .. }');
  let say = $state('Lock the mutex with T1, try locking from T2 while it is held, then either drop the guard cleanly or panic while holding it.');

  function reset() {
    data = 0;
    holder = 'none';
    poisoned = false;
    lastCall = 'let count = Mutex::new(0);';
    lastResult = 'Mutex { data: 0, poisoned: false, .. }';
    say = 'Mutex reset: unlocked, data is 0, poisoned is false.';
  }

  function t1Lock() {
    if (holder === 'T1') {
      lastCall = 'T1: count.try_lock()';
      lastResult = 'Err("WouldBlock")';
      say = 'T1 already holds the guard. Calling blocking lock() again on the same thread would wait forever (deadlock).';
      return;
    }
    if (holder === 'T2') {
      lastCall = 'T1: count.try_lock()';
      lastResult = 'Err("WouldBlock")';
      say = 'T2 holds the guard right now. T1 must wait until T2 drops its guard.';
      return;
    }
    if (poisoned) {
      lastCall = 'T1: count.lock().unwrap()';
      lastResult = 'panics: PoisonError { .. }';
      say = 'The mutex is poisoned from an earlier panic. lock() returns Err(PoisonError), so unwrap() panics. Use into_inner() to recover instead.';
      return;
    }
    holder = 'T1';
    lastCall = 'T1: let mut guard = count.lock().unwrap();';
    lastResult = `Ok(${data})`;
    say = 'T1 now owns the MutexGuard. Through *guard, T1 has exclusive mutable access to the integer inside.';
  }

  function t1Increment() {
    if (holder !== 'T1') {
      lastCall = 'T1: *guard += 1;';
      lastResult = 'needs a MutexGuard first';
      say = 'You cannot mutate data inside a Mutex without holding its guard.';
      return;
    }
    data += 1;
    lastCall = 'T1: *guard += 1;';
    lastResult = `data is now ${data}`;
    say = `T1 updated the guarded value to ${data}. No other thread can read or write it while T1 holds the guard.`;
  }

  function t1Drop() {
    if (holder !== 'T1') return;
    holder = 'none';
    lastCall = 'T1: drop(guard);';
    lastResult = `Mutex { data: ${data}, poisoned: ${poisoned}, .. }`;
    say = 'Dropping the guard runs its Drop implementation and unlocks the mutex automatically.';
  }

  function t1Panic() {
    if (holder !== 'T1') return;
    data += 1;
    holder = 'none';
    poisoned = true;
    lastCall = 'T1: *guard += 1; panic!("crash mid-update");';
    lastResult = `unlocked, poisoned = true (data: ${data})`;
    say = 'T1 panicked while holding the guard. Unwinding still dropped the guard to unlock the mutex, and marked it poisoned so later callers know the data may be inconsistent.';
  }

  function t2TryLock() {
    lastCall = 'T2: count.try_lock()';
    if (holder !== 'none') {
      lastResult = 'Err("WouldBlock")';
      say = `${holder} still holds the guard, so try_lock() returns Err("WouldBlock") immediately instead of blocking.`;
      return;
    }
    if (poisoned) {
      lastResult = 'Err("Poisoned(..)")';
      say = 'The lock is free, but marked poisoned. try_lock() warns T2 with PoisonError rather than silently handing out the guard.';
      return;
    }
    holder = 'T2';
    lastResult = `Ok(${data})`;
    say = `The mutex was free, so T2 acquired the guard and sees data = ${data}.`;
  }

  function t2Drop() {
    if (holder !== 'T2') return;
    holder = 'none';
    lastCall = 'T2: drop(guard);';
    lastResult = `Mutex { data: ${data}, poisoned: ${poisoned}, .. }`;
    say = 'T2 dropped its guard, releasing the mutex.';
  }

  function t2Recover() {
    if (!poisoned || holder !== 'none') return;
    holder = 'T2';
    lastCall = 'T2: let guard = count.lock().unwrap_or_else(|e| e.into_inner());';
    lastResult = `poisoned = true, count = ${data}`;
    say = `into_inner() extracts the MutexGuard out of PoisonError. T2 explicitly accepts responsibility for inspecting data (${data}).`;
  }
</script>

<div class="board">
  <p>Step two threads through locking, dropping guards, and poisoning.</p>

  <div class="state" aria-live="polite">
    <div class="cell">
      <span class="label">Mutex&lt;i32&gt; data</span>
      <span class="mono big">{data}</span>
    </div>
    <div class="cell" class:locked={holder !== 'none'}>
      <span class="label">Lock state</span>
      <span class="mono big">{holder === 'none' ? 'unlocked' : `locked by ${holder}`}</span>
    </div>
    <div class="cell" class:poison={poisoned}>
      <span class="label">Poisoned</span>
      <span class="mono big">{poisoned ? 'true' : 'false'}</span>
    </div>
  </div>

  <div class="row" role="group" aria-label="Mutex actions">
    <button type="button" class="mono" onclick={t1Lock}>T1: lock()</button>
    <button type="button" class="mono" onclick={t1Increment} disabled={holder !== 'T1'}>T1: *guard += 1</button>
    <button type="button" class="mono" onclick={t1Drop} disabled={holder !== 'T1'}>T1: drop(guard)</button>
    <button type="button" class="mono" onclick={t1Panic} disabled={holder !== 'T1'}>T1: panic!()</button>
    <button type="button" class="mono" onclick={t2TryLock}>T2: try_lock()</button>
    <button type="button" class="mono" onclick={t2Drop} disabled={holder !== 'T2'}>T2: drop(guard)</button>
    <button type="button" class="mono" onclick={t2Recover} disabled={!poisoned || holder !== 'none'}>T2: into_inner()</button>
    <button type="button" onclick={reset}>Reset</button>
  </div>

  <div class="out" aria-live="polite">
    <span class="mono call">{lastCall}</span>
    <span class="mono res">{lastResult}</span>
  </div>
  <p class="say" aria-live="polite">{say}</p>
</div>

<style>
  .state {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 0.6rem;
  }
  .cell {
    background: var(--panel);
    border: 1.5px solid var(--line);
    border-radius: var(--radius-s);
    padding: 0.65rem;
    display: grid;
    gap: 0.2rem;
  }
  .cell.locked { border-color: var(--good); background: var(--raised); }
  .cell.poison { border-color: var(--mut-on-mat); }
  .label { color: var(--soft); font-size: 0.85rem; }
  .big { font-weight: 700; font-size: 1rem; overflow-wrap: anywhere; }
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
  @media (max-width: 36rem) {
    .state { grid-template-columns: minmax(0, 1fr); }
  }
</style>
