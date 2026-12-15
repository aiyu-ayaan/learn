<script lang="ts">
  // Interactive lock-order simulator backed by real runs with rustc 1.100.1.
  type Mode = 'opposite' | 'same';
  type Owner = null | 'T1' | 'T2';
  type ThreadState = 'ready' | 'one' | 'waiting' | 'done';

  let mode = $state<Mode>('opposite');
  let lockA = $state<Owner>(null);
  let lockB = $state<Owner>(null);
  let t1 = $state<ThreadState>('ready');
  let t2 = $state<ThreadState>('ready');
  let say = $state('Both locks are free. Step T1 and T2 in opposite order to watch them block each other.');

  const t2First = $derived(mode === 'opposite' ? 'B' : 'A');
  const t2Second = $derived(mode === 'opposite' ? 'A' : 'B');
  const deadlocked = $derived(t1 === 'waiting' && t2 === 'waiting');

  function ownerOf(lock: 'A' | 'B'): Owner {
    return lock === 'A' ? lockA : lockB;
  }
  function setOwner(lock: 'A' | 'B', who: Owner) {
    if (lock === 'A') lockA = who;
    else lockB = who;
  }

  function reset(nextMode: Mode = mode) {
    mode = nextMode;
    lockA = null;
    lockB = null;
    t1 = 'ready';
    t2 = 'ready';
    say =
      nextMode === 'opposite'
        ? 'Opposite order: T1 locks A then B, while T2 locks B then A. Step T1 once, then T2 once, to reach a deadlock.'
        : 'Same order: both T1 and T2 lock A then B. Try stepping them in any order: one may wait, but they never deadlock.';
  }

  function stepT1() {
    if (deadlocked) {
      say = 'Deadlock: T1 holds A and waits for B, while T2 holds B and waits for A. Neither thread can move. Press Reset.';
      return;
    }
    if (t1 === 'done') {
      say = 'T1 already finished and dropped both guards.';
      return;
    }
    if (t1 === 'ready') {
      if (lockA === null) {
        lockA = 'T1';
        t1 = 'one';
        say = 'T1 locked A. Next it needs B.';
      } else {
        t1 = 'waiting';
        say = `T1 asked for A, but ${lockA} holds A. T1 waits.`;
      }
      return;
    }
    if (t1 === 'one') {
      if (lockB === null) {
        lockB = 'T1';
        lockA = null;
        lockB = null;
        t1 = 'done';
        if (t2 === 'waiting') t2 = 'ready';
        say = 'T1 locked B, printed "t1 got both", and dropped both guards. A and B are free.';
      } else {
        t1 = 'waiting';
        say =
          t2 === 'waiting'
            ? 'Deadlock: T1 holds A and waits for B; T2 holds B and waits for A. Neither thread can proceed.'
            : 'T1 asked for B, but T2 holds B. T1 waits while still holding A.';
      }
      return;
    }
    if (t1 === 'waiting') {
      if (lockA === 'T1' && lockB === null) {
        lockA = null;
        t1 = 'done';
        if (t2 === 'waiting') t2 = 'ready';
        say = 'B is now free. T1 took B, finished, and released both locks.';
      } else if (lockA === null) {
        lockA = 'T1';
        t1 = 'one';
        say = 'A is now free. T1 locked A and next needs B.';
      } else {
        say = 'T1 is still blocked waiting for the lock.';
      }
    }
  }

  function stepT2() {
    if (deadlocked) {
      say = 'Deadlock: T2 holds B and waits for A, while T1 holds A and waits for B. Neither thread can move. Press Reset.';
      return;
    }
    if (t2 === 'done') {
      say = 'T2 already finished and dropped both guards.';
      return;
    }
    if (t2 === 'ready') {
      if (ownerOf(t2First) === null) {
        setOwner(t2First, 'T2');
        t2 = 'one';
        say = `T2 locked ${t2First}. Next it needs ${t2Second}.`;
      } else {
        t2 = 'waiting';
        say = `T2 asked for ${t2First}, but ${ownerOf(t2First)} holds ${t2First}. T2 waits without holding any lock.`;
      }
      return;
    }
    if (t2 === 'one') {
      if (ownerOf(t2Second) === null) {
        setOwner(t2First, null);
        setOwner(t2Second, null);
        t2 = 'done';
        if (t1 === 'waiting') t1 = 'ready';
        say = `T2 locked ${t2Second}, printed "t2 got both", and dropped both guards. A and B are free.`;
      } else {
        t2 = 'waiting';
        say =
          t1 === 'waiting'
            ? 'Deadlock: T1 holds A and waits for B; T2 holds B and waits for A. Neither thread can proceed.'
            : `T2 asked for ${t2Second}, but T1 holds ${t2Second}. T2 waits while still holding ${t2First}.`;
      }
      return;
    }
    if (t2 === 'waiting') {
      if (ownerOf(t2First) === 'T2' && ownerOf(t2Second) === null) {
        setOwner(t2First, null);
        t2 = 'done';
        if (t1 === 'waiting') t1 = 'ready';
        say = `${t2Second} is now free. T2 took ${t2Second}, finished, and released both locks.`;
      } else if (ownerOf(t2First) === null) {
        setOwner(t2First, 'T2');
        t2 = 'one';
        say = `${t2First} is now free. T2 locked ${t2First} and next needs ${t2Second}.`;
      } else {
        say = `T2 is still blocked waiting for ${ownerOf(t2First) === 'T2' ? t2Second : t2First}.`;
      }
    }
  }

  function statusText(who: 'T1' | 'T2', st: ThreadState, first: string, second: string): string {
    if (deadlocked) return `Deadlocked (holds ${who === 'T1' ? 'A' : 'B'}, wants ${who === 'T1' ? 'B' : 'A'})`;
    if (st === 'ready') return `Ready (next: lock ${first})`;
    if (st === 'one') return `Holds ${first} (next: lock ${second})`;
    if (st === 'waiting') {
      const holdsFirst = (who === 'T1' ? lockA : ownerOf(first as 'A' | 'B')) === who;
      return holdsFirst ? `Waiting for ${second} (holds ${first})` : `Waiting for ${first}`;
    }
    return 'Done (guards dropped)';
  }
</script>

<div class="board">
  <p>Choose a lock order, then step the two threads.</p>
  <div class="row" role="group" aria-label="Lock order">
    <button type="button" class="mono" aria-pressed={mode === 'opposite'} onclick={() => reset('opposite')}>Opposite: A→B, B→A</button>
    <button type="button" class="mono" aria-pressed={mode === 'same'} onclick={() => reset('same')}>Same: A→B, A→B</button>
  </div>
  <div class="row" role="group" aria-label="Thread steps">
    <button type="button" class="mono" onclick={stepT1}>Step T1</button>
    <button type="button" class="mono" onclick={stepT2}>Step T2</button>
    <button type="button" onclick={() => reset(mode)}>Reset</button>
  </div>

  <div class="grid">
    <div class="card" class:held={lockA !== null} class:stuck={deadlocked}>
      <span class="label mono">Mutex A</span>
      <span class="paper val">1</span>
      <span class="meta">{lockA ? `Held by ${lockA}` : 'Free'}</span>
    </div>
    <div class="card" class:held={lockB !== null} class:stuck={deadlocked}>
      <span class="label mono">Mutex B</span>
      <span class="paper val">2</span>
      <span class="meta">{lockB ? `Held by ${lockB}` : 'Free'}</span>
    </div>
  </div>

  <div class="grid">
    <div class="card" class:done={t1 === 'done'} class:stuck={deadlocked}>
      <span class="label mono">Thread T1 (A → B)</span>
      <span class="meta">{statusText('T1', t1, 'A', 'B')}</span>
    </div>
    <div class="card" class:done={t2 === 'done'} class:stuck={deadlocked}>
      <span class="label mono">Thread T2 ({t2First} → {t2Second})</span>
      <span class="meta">{statusText('T2', t2, t2First, t2Second)}</span>
    </div>
  </div>

  <p class="say" aria-live="polite">{say}</p>
</div>

<style>
  .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(11rem, 1fr)); gap: 0.75rem; }
  .card { background: var(--panel); border: 1.5px solid var(--line); border-radius: var(--radius-s); padding: 0.75rem; display: grid; gap: 0.45rem; min-width: 0; }
  .card.held { border-color: var(--owner); }
  .card.done { border-color: var(--good); }
  .card.stuck { border-color: var(--mut); background: var(--raised); }
  .label { font-weight: 700; }
  .val { display: inline-flex; align-items: center; justify-content: center; width: 2.4rem; height: 2.1rem; border-radius: 3px; }
  .meta { color: var(--soft); font-size: 0.95rem; overflow-wrap: break-word; }
</style>
