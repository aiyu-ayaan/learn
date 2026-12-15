<script lang="ts">
  // Results from real runs with rustc 1.100.1 (edition 2024) and Miri (nightly).
  type Tab = 'arc' | 'mutex';

  let tab = $state<Tab>('arc');

  // --- MyArc simulation state ---
  let arcSound = $state(true);
  let arcCount = $state(1);
  let arcAAlive = $state(true);
  let arcBAlive = $state(false);
  let arcARead = $state(false);
  let arcFreed = $state(false);
  let arcRace = $state(false);
  let arcFenceRan = $state(false);
  let arcSay = $state(
    'Thread A created MyArc::new("hello") with count = 1. Clone it to Thread B, read on A, then drop both handles to trace Release and fence(Acquire).',
  );

  function arcCloneB() {
    if (arcFreed || !arcAAlive) {
      arcSay = 'Reset first: the Arc allocation has already been freed.';
      return;
    }
    if (arcBAlive) {
      arcSay = 'Thread B already holds a clone (count = 2).';
      return;
    }
    arcBAlive = true;
    arcCount = 2;
    arcSay =
      'MyArc::clone ran count.fetch_add(1, Relaxed) -> count is now 2. Relaxed suffices because Thread A already synchronises when spawning or sending the clone to Thread B.';
  }

  function arcReadA() {
    if (!arcAAlive) {
      arcSay = 'Thread A already dropped its clone and cannot read data.';
      return;
    }
    arcARead = true;
    arcSay = 'Thread A read inner.data ("hello") through &T. That read must happen-before whichever thread frees inner.';
  }

  function arcDropA() {
    if (!arcAAlive) {
      arcSay = 'Thread A has already dropped its clone.';
      return;
    }
    arcAAlive = false;
    const prev = arcCount;
    arcCount -= 1;
    if (prev > 1) {
      arcSay = arcSound
        ? 'Thread A ran fetch_sub(1, Release): saw 2 -> 1, returned early, and published its prior reads to the final dropper.'
        : 'Thread A ran fetch_sub(1, Relaxed): saw 2 -> 1 and returned early without publishing a Release edge.';
    } else {
      arcFinishDrop('Thread A');
    }
  }

  function arcDropB() {
    if (!arcBAlive) {
      arcSay = 'Thread B does not hold a clone right now. Click Clone for Thread B first.';
      return;
    }
    arcBAlive = false;
    const prev = arcCount;
    arcCount -= 1;
    if (prev > 1) {
      arcSay = arcSound
        ? 'Thread B ran fetch_sub(1, Release): saw 2 -> 1, returned early, and published its prior reads.'
        : 'Thread B ran fetch_sub(1, Relaxed): saw 2 -> 1 and returned early without a Release edge.';
    } else {
      arcFinishDrop('Thread B');
    }
  }

  function arcFinishDrop(who: string) {
    arcFreed = true;
    if (arcSound) {
      arcFenceRan = true;
      arcRace = false;
      arcSay = `${who} saw prev == 1, executed fence(Acquire) to synchronise with every earlier Release fetch_sub, and safely freed ArcInner with Box::from_raw.`;
    } else {
      arcFenceRan = false;
      arcRace = arcARead;
      arcSay = arcARead
        ? `DATA RACE (UB): ${who} saw prev == 1 and freed ArcInner with no Release/Acquire edge! Its destructor can race with Thread A's earlier read of data.`
        : `${who} freed ArcInner with no Release/Acquire edge. Any earlier access from another thread would be a data race (UB).`;
    }
  }

  function arcReset() {
    arcCount = 1;
    arcAAlive = true;
    arcBAlive = false;
    arcARead = false;
    arcFreed = false;
    arcRace = false;
    arcFenceRan = false;
    arcSay = 'Reset: Thread A owns the single MyArc (count = 1).';
  }

  // --- MyMutex simulation state ---
  let mtxSound = $state(true);
  let locked = $state(false);
  let holder = $state<'none' | 'A' | 'B'>('none');
  let bSpinning = $state(false);
  let mtxVal = $state(0);
  let mtxRace = $state(false);
  let mtxSay = $state(
    'MyMutex starts unlocked (locked = false, data = 0). Lock from Thread A, try locking from Thread B, mutate, and unlock.',
  );

  function mtxLockA() {
    if (holder === 'A') {
      mtxSay = 'Thread A already holds MyMutexGuard.';
      return;
    }
    if (locked) {
      mtxSay = 'locked is true (held by Thread B), so Thread A would spin in compare_exchange_weak until B unlocks.';
      return;
    }
    locked = true;
    holder = 'A';
    mtxRace = false;
    mtxSay = mtxSound
      ? 'Thread A swapped locked false -> true with Ordering::Acquire and received MyMutexGuard.'
      : 'Thread A swapped locked false -> true with Ordering::Relaxed (no Acquire edge!).';
  }

  function mtxLockB() {
    if (holder === 'B') {
      mtxSay = 'Thread B already holds MyMutexGuard.';
      return;
    }
    if (locked) {
      bSpinning = true;
      mtxSay = 'compare_exchange_weak saw locked == true. Thread B spins with thread::yield_now() until Thread A drops its guard.';
      return;
    }
    locked = true;
    holder = 'B';
    bSpinning = false;
    if (!mtxSound && mtxVal > 0) {
      mtxRace = true;
      mtxSay =
        'DATA RACE (Miri UB): Thread B entered with Relaxed ordering. Without Release -> Acquire between A unlock and B lock, reading/writing UnsafeCell is a data race!';
    } else {
      mtxRace = false;
      mtxSay = mtxSound
        ? `Thread B swapped locked false -> true with Acquire, synchronised with Thread A's Release store, and sees data = ${mtxVal}.`
        : 'Thread B locked with Relaxed. Mutate data on A, unlock, then lock on B to see why Relaxed causes a data race.';
    }
  }

  function mtxInc() {
    if (holder === 'none') {
      mtxSay = 'Neither thread holds a guard. Lock the mutex first.';
      return;
    }
    mtxVal += 1;
    mtxSay = `Thread ${holder} mutated *guard += 1 through UnsafeCell (data is now ${mtxVal}).`;
  }

  function mtxUnlock() {
    if (holder === 'none') {
      mtxSay = 'Mutex is already unlocked.';
      return;
    }
    const prev = holder;
    locked = false;
    holder = 'none';
    mtxSay = mtxSound
      ? `Thread ${prev} dropped MyMutexGuard, running locked.store(false, Ordering::Release) to publish data = ${mtxVal}.`
      : `Thread ${prev} dropped MyMutexGuard with locked.store(false, Ordering::Relaxed) — data = ${mtxVal} is NOT synchronised!`;
  }

  function mtxReset() {
    locked = false;
    holder = 'none';
    bSpinning = false;
    mtxVal = 0;
    mtxRace = false;
    mtxSay = 'Reset: locked = false, data = 0, no thread holds the guard.';
  }
</script>

<div class="board">
  <div class="row" role="group" aria-label="Choose primitive to simulate">
    <button type="button" aria-pressed={tab === 'arc'} onclick={() => (tab = 'arc')}>
      MyArc&lt;T&gt; refcount &amp; fence
    </button>
    <button type="button" aria-pressed={tab === 'mutex'} onclick={() => (tab = 'mutex')}>
      MyMutex&lt;T&gt; lock &amp; guard
    </button>
  </div>

  {#if tab === 'arc'}
    <div class="row" role="group" aria-label="MyArc memory ordering">
      <button type="button" aria-pressed={arcSound} onclick={() => { arcSound = true; arcReset(); }}>
        Release + Acquire fence (sound)
      </button>
      <button type="button" aria-pressed={!arcSound} onclick={() => { arcSound = false; arcReset(); }}>
        Relaxed only (UB)
      </button>
    </div>

    <div class="row" role="group" aria-label="MyArc actions">
      <button type="button" onclick={arcCloneB} disabled={arcFreed || arcBAlive}>Clone for Thread B</button>
      <button type="button" onclick={arcReadA} disabled={!arcAAlive}>Thread A: read data</button>
      <button type="button" onclick={arcDropA} disabled={!arcAAlive}>Thread A: drop</button>
      <button type="button" onclick={arcDropB} disabled={!arcBAlive}>Thread B: drop</button>
      <button type="button" onclick={arcReset}>Reset</button>
    </div>

    <div class="grid2">
      <div class="panel">
        <span class="label mono">Threads</span>
        <div class="t-row mono">
          <span>Thread A:</span>
          <span class="badge" class:ok={arcAAlive}>{arcAAlive ? (arcARead ? 'live (read data)' : 'live') : 'dropped'}</span>
        </div>
        <div class="t-row mono">
          <span>Thread B:</span>
          <span class="badge" class:ok={arcBAlive}>{arcBAlive ? 'live' : 'none / dropped'}</span>
        </div>
      </div>

      <div class="panel" class:freed={arcFreed} class:danger={arcRace}>
        <span class="label mono">Heap ArcInner&lt;String&gt; {arcFreed ? '(freed)' : '(live)'}</span>
        <div class="mem-row">
          <div class="slot">
            <span class="slot-k mono">count</span>
            <span class="paper slot-v">{arcCount}</span>
          </div>
          <div class="slot">
            <span class="slot-k mono">data</span>
            <span class="paper slot-v">{arcFreed ? 'freed' : '"hello"'}</span>
          </div>
        </div>
        <span class="meta mono">
          {#if arcRace}Data race: freed without Acquire edge
          {:else if arcFenceRan}fence(Acquire) ran before Box::from_raw
          {:else}Waiting for count to reach 0{/if}
        </span>
      </div>
    </div>

    <p class="say" aria-live="polite">{arcSay}</p>
  {:else}
    <div class="row" role="group" aria-label="MyMutex memory ordering">
      <button type="button" aria-pressed={mtxSound} onclick={() => { mtxSound = true; mtxReset(); }}>
        Acquire / Release (sound)
      </button>
      <button type="button" aria-pressed={!mtxSound} onclick={() => { mtxSound = false; mtxReset(); }}>
        Relaxed (Miri data race)
      </button>
    </div>

    <div class="row" role="group" aria-label="MyMutex actions">
      <button type="button" onclick={mtxLockA}>Thread A: lock()</button>
      <button type="button" onclick={mtxLockB}>{bSpinning && !locked ? 'Thread B: retry lock()' : 'Thread B: lock()'}</button>
      <button type="button" onclick={mtxInc} disabled={holder === 'none'}>*guard += 1</button>
      <button type="button" onclick={mtxUnlock} disabled={holder === 'none'}>drop(guard)</button>
      <button type="button" onclick={mtxReset}>Reset</button>
    </div>

    <div class="grid2">
      <div class="panel">
        <span class="label mono">Threads</span>
        <div class="t-row mono">
          <span>Thread A:</span>
          <span class="badge" class:ok={holder === 'A'}>{holder === 'A' ? 'holds MyMutexGuard' : 'idle'}</span>
        </div>
        <div class="t-row mono">
          <span>Thread B:</span>
          <span class="badge" class:ok={holder === 'B'}>{holder === 'B' ? 'holds MyMutexGuard' : bSpinning ? 'spinning (yield_now)' : 'idle'}</span>
        </div>
      </div>

      <div class="panel" class:danger={mtxRace}>
        <span class="label mono">MyMutex&lt;usize&gt; in memory</span>
        <div class="mem-row">
          <div class="slot">
            <span class="slot-k mono">locked</span>
            <span class="paper slot-v">{locked ? 'true' : 'false'}</span>
          </div>
          <div class="slot">
            <span class="slot-k mono">UnsafeCell</span>
            <span class="paper slot-v">{mtxVal}</span>
          </div>
        </div>
        <span class="meta mono">
          {#if mtxRace}Miri: Undefined Behavior (Data race on UnsafeCell)
          {:else if holder !== 'none'}Exclusive &amp;mut usize owned by Thread {holder}
          {:else}Unlocked; ready for next Acquire swap{/if}
        </span>
      </div>
    </div>

    <p class="say" aria-live="polite">{mtxSay}</p>
  {/if}
</div>

<style>
  .grid2 {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.75rem;
  }
  .panel {
    background: var(--panel);
    border: 1.5px solid var(--line);
    border-radius: var(--radius-s);
    padding: 0.75rem;
    display: grid;
    gap: 0.55rem;
    align-content: start;
    min-width: 0;
  }
  .panel.freed { border-style: dashed; border-color: var(--good); }
  .panel.danger { border-color: var(--mut); }
  .label { font-size: 0.85rem; color: var(--soft); font-weight: 700; }
  .t-row {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 0.35rem;
    align-items: center;
    font-size: 0.88rem;
  }
  .badge {
    font-size: 0.8rem;
    padding: 0.12rem 0.45rem;
    border-radius: 4px;
    border: 1px solid var(--line);
    color: var(--soft);
  }
  .badge.ok { border-color: var(--good); color: var(--good); }
  .mem-row {
    display: flex;
    flex-wrap: wrap;
    gap: 0.6rem;
  }
  .slot {
    display: grid;
    gap: 0.2rem;
  }
  .slot-k { font-size: 0.78rem; color: var(--soft); }
  .slot-v {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 4.5rem;
    padding: 0.3rem 0.55rem;
    border-radius: 5px;
    border: 1px solid var(--paper-rule);
    font-size: 0.9rem;
  }
  .meta { font-size: 0.82rem; color: var(--soft); overflow-wrap: anywhere; }
  button:disabled { opacity: 0.45; cursor: not-allowed; }
  @media (max-width: 42rem) {
    .grid2 { grid-template-columns: minmax(0, 1fr); }
  }
</style>
