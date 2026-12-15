<script lang="ts">
  // Ordering rules from std::sync::atomic::Ordering and the Rustonomicon; verified with rustc 1.100.1.
  type Scenario = 'publish' | 'flags';
  type OrderKey = 'relaxed' | 'acqrel' | 'seqcst';

  interface Outcome {
    label: string;
    allowed: boolean;
    note: string;
  }

  interface Detail {
    t1: string[];
    t2: string[];
    mem: { name: string; initial: string }[];
    outcomes: Outcome[];
    say: string;
  }

  let scenario = $state<Scenario>('publish');
  let ordering = $state<OrderKey>('acqrel');

  const data: Record<Scenario, Record<OrderKey, Detail>> = {
    publish: {
      relaxed: {
        t1: ['data.store(42, Relaxed)', 'ready.store(true, Relaxed)'],
        t2: ['while !ready.load(Relaxed) {}', 'let x = data.load(Relaxed)'],
        mem: [
          { name: 'data', initial: '0 -> 42' },
          { name: 'ready', initial: 'false -> true' },
        ],
        outcomes: [
          { label: 'x = 42', allowed: true, note: 'Allowed: writes happened to become visible in order.' },
          { label: 'x = 0', allowed: true, note: 'Allowed: Relaxed creates no happens-before edge, so ready can appear true before data = 42.' },
        ],
        say: 'Relaxed keeps each single atomic indivisible, but gives no ordering guarantee between data and ready. Thread 2 may see ready == true and still read data == 0.',
      },
      acqrel: {
        t1: ['data.store(42, Relaxed)', 'ready.store(true, Release)'],
        t2: ['while !ready.load(Acquire) {}', 'let x = data.load(Relaxed)'],
        mem: [
          { name: 'data', initial: '0 -> 42' },
          { name: 'ready', initial: 'false -> true' },
        ],
        outcomes: [
          { label: 'x = 42', allowed: true, note: 'Guaranteed: Release publishes prior writes; Acquire sees true and synchronises with it.' },
          { label: 'x = 0', allowed: false, note: 'Forbidden: once Acquire observes true from Release, data = 42 is guaranteed visible.' },
        ],
        say: 'Release on the store pairs with Acquire on the load. Every write before ready.store(true, Release) is visible after ready.load(Acquire) returns true, so x is always 42.',
      },
      seqcst: {
        t1: ['data.store(42, Relaxed)', 'ready.store(true, SeqCst)'],
        t2: ['while !ready.load(SeqCst) {}', 'let x = data.load(Relaxed)'],
        mem: [
          { name: 'data', initial: '0 -> 42' },
          { name: 'ready', initial: 'false -> true' },
        ],
        outcomes: [
          { label: 'x = 42', allowed: true, note: 'Guaranteed: SeqCst includes Release on stores and Acquire on loads.' },
          { label: 'x = 0', allowed: false, note: 'Forbidden: SeqCst is strictly stronger than Acquire/Release.' },
        ],
        say: 'SeqCst gives everything Acquire/Release gives, plus one single global order across all SeqCst operations. For a single flag, Acquire and Release are already enough.',
      },
    },
    flags: {
      relaxed: {
        t1: ['x.store(1, Relaxed)', 'let r1 = y.load(Relaxed)'],
        t2: ['y.store(1, Relaxed)', 'let r2 = x.load(Relaxed)'],
        mem: [
          { name: 'x', initial: '0 -> 1' },
          { name: 'y', initial: '0 -> 1' },
        ],
        outcomes: [
          { label: 'r1 = 1 or r2 = 1', allowed: true, note: 'Allowed: at least one thread saw the other write.' },
          { label: 'r1 = 0 and r2 = 0', allowed: true, note: 'Allowed: each thread can read before the other write reaches it.' },
        ],
        say: 'With Relaxed on two separate atomics x and y, both threads can miss each other and observe r1 = 0 and r2 = 0.',
      },
      acqrel: {
        t1: ['x.store(1, Release)', 'let r1 = y.load(Acquire)'],
        t2: ['y.store(1, Release)', 'let r2 = x.load(Acquire)'],
        mem: [
          { name: 'x', initial: '0 -> 1' },
          { name: 'y', initial: '0 -> 1' },
        ],
        outcomes: [
          { label: 'r1 = 1 or r2 = 1', allowed: true, note: 'Allowed: one or both threads observed the other store.' },
          { label: 'r1 = 0 and r2 = 0', allowed: true, note: 'Still allowed: Release on x does not pair with Acquire on a different atomic y.' },
        ],
        say: 'Acquire and Release only pair on the same atomic. Here Thread 1 writes x and reads y, while Thread 2 writes y and reads x, so r1 = 0 and r2 = 0 is still allowed.',
      },
      seqcst: {
        t1: ['x.store(1, SeqCst)', 'let r1 = y.load(SeqCst)'],
        t2: ['y.store(1, SeqCst)', 'let r2 = x.load(SeqCst)'],
        mem: [
          { name: 'x', initial: '0 -> 1' },
          { name: 'y', initial: '0 -> 1' },
        ],
        outcomes: [
          { label: 'r1 = 1 or r2 = 1', allowed: true, note: 'Guaranteed: one store comes first in the single global SeqCst order.' },
          { label: 'r1 = 0 and r2 = 0', allowed: false, note: 'Forbidden: whichever store happened first must be visible to the other thread.' },
        ],
        say: 'SeqCst forces every thread to agree on one total order of all SeqCst operations. One of x.store(1) or y.store(1) comes first, so r1 = 0 and r2 = 0 cannot happen.',
      },
    },
  };

  const now = $derived(data[scenario][ordering]);
</script>

<div class="board">
  <p>Pick a pattern and a memory ordering to see which outcomes the memory model permits.</p>
  <div class="row" role="group" aria-label="Pattern">
    <button type="button" aria-pressed={scenario === 'publish'} onclick={() => (scenario = 'publish')}>Message passing (data + ready)</button>
    <button type="button" aria-pressed={scenario === 'flags'} onclick={() => (scenario = 'flags')}>Two flags (x and y)</button>
  </div>
  <div class="row" role="group" aria-label="Memory ordering">
    <button type="button" class="mono" aria-pressed={ordering === 'relaxed'} onclick={() => (ordering = 'relaxed')}>Relaxed</button>
    <button type="button" class="mono" aria-pressed={ordering === 'acqrel'} onclick={() => (ordering = 'acqrel')}>Acquire / Release</button>
    <button type="button" class="mono" aria-pressed={ordering === 'seqcst'} onclick={() => (ordering = 'seqcst')}>SeqCst</button>
  </div>

  <div class="mem-row">
    {#each now.mem as m}
      <div class="mem-item">
        <span class="mono soft">{m.name}</span>
        <span class="paper chip">{m.initial}</span>
      </div>
    {/each}
  </div>

  <div class="threads">
    <div class="thread">
      <span class="head mono">Thread 1</span>
      {#each now.t1 as line}<code class="line">{line}</code>{/each}
    </div>
    <div class="thread">
      <span class="head mono">Thread 2</span>
      {#each now.t2 as line}<code class="line">{line}</code>{/each}
    </div>
  </div>

  <ul class="outcomes">
    {#each now.outcomes as o}
      <li class:ok={o.allowed} class:no={!o.allowed}>
        <span class="badge mono">{o.allowed ? 'Permitted' : 'Forbidden'}</span>
        <strong class="mono">{o.label}</strong>
        <span class="soft">{o.note}</span>
      </li>
    {/each}
  </ul>

  <p class="say" aria-live="polite">{now.say}</p>
</div>

<style>
  .mem-row { display: flex; flex-wrap: wrap; gap: 0.75rem; }
  .mem-item { display: inline-flex; align-items: center; gap: 0.5rem; background: var(--panel); border: 1.5px solid var(--line); border-radius: var(--radius-s); padding: 0.4rem 0.65rem; }
  .chip { padding: 0.15rem 0.5rem; border-radius: 3px; font-size: 0.9rem; }
  .threads { display: grid; grid-template-columns: repeat(auto-fit, minmax(12rem, 1fr)); gap: 0.75rem; }
  .thread { background: var(--panel); border: 1.5px solid var(--line); border-radius: var(--radius-s); padding: 0.7rem; display: grid; gap: 0.35rem; min-width: 0; }
  .head { font-weight: 700; color: var(--soft); font-size: 0.9rem; }
  .line { overflow-wrap: anywhere; font-size: 0.9rem; }
  .outcomes { list-style: none; margin: 0; padding: 0; display: grid; gap: 0.5rem; }
  .outcomes li { background: var(--panel); border-left: 4px solid var(--line); border-radius: 4px; padding: 0.55rem 0.75rem; margin: 0 !important; display: grid; gap: 0.2rem; }
  .outcomes li.ok { border-left-color: var(--good); }
  .outcomes li.no { border-left-color: var(--mut); }
  .badge { font-size: 0.8rem; color: var(--soft); }
  .soft { color: var(--soft); font-size: 0.92rem; }
</style>
