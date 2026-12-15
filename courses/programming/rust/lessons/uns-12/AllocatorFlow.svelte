<script lang="ts">
  // Results from real runs with rustc 1.100.1 (edition 2024).
  // std::alloc::Allocator was stabilised in Rust 1.100.0.
  type Mode = 'global' | 'trait';

  interface GlobalStep {
    label: string;
    op: string;
    layout: string;
    allocs: number;
    bytes: number;
    deallocs: number;
    heapLive: boolean;
    say: string;
  }

  const globalSteps: GlobalStep[] = [
    {
      label: '1. Before Vec',
      op: 'snapshot counters',
      layout: 'none yet',
      allocs: 0,
      bytes: 0,
      deallocs: 0,
      heapLive: false,
      say: 'Before Vec::with_capacity(4), the CountingSystem counters record 0 allocations and 0 bytes since the snapshot.',
    },
    {
      label: '2. Vec::with_capacity(4)',
      op: 'CountingSystem::alloc(layout)',
      layout: 'Layout { size: 16, align: 4 }',
      allocs: 1,
      bytes: 16,
      deallocs: 0,
      heapLive: true,
      say: 'Vec asks #[global_allocator] for 4 * size_of::<i32>() = 16 bytes aligned to 4. CountingSystem increments the atomic counters and forwards to System::alloc.',
    },
    {
      label: '3. drop(v)',
      op: 'CountingSystem::dealloc(ptr, layout)',
      layout: 'Layout { size: 16, align: 4 }',
      allocs: 1,
      bytes: 16,
      deallocs: 1,
      heapLive: false,
      say: 'Dropping v passes the exact same pointer and Layout back to CountingSystem::dealloc, which increments deallocs to 1 and calls System::dealloc.',
    },
  ];

  let mode = $state<Mode>('global');
  let stepAt = $state(1);
  const g = $derived(globalSteps[stepAt]);
</script>

<div class="board">
  <p>Inspect how <code>GlobalAlloc</code> (one per binary) and <code>std::alloc::Allocator</code> (per collection, stable since Rust 1.100.0) work with <code>Layout</code>.</p>

  <div class="row" role="group" aria-label="Allocator trait view">
    <button type="button" class="mono" aria-pressed={mode === 'global'} onclick={() => (mode = 'global')}>GlobalAlloc (#[global_allocator])</button>
    <button type="button" class="mono" aria-pressed={mode === 'trait'} onclick={() => (mode = 'trait')}>Allocator trait (per collection)</button>
  </div>

  {#if mode === 'global'}
    <div class="row" role="group" aria-label="GlobalAlloc step">
      {#each globalSteps as s, i}
        <button type="button" class="mono small-btn" aria-pressed={stepAt === i} onclick={() => (stepAt = i)}>{s.label}</button>
      {/each}
    </div>

    <div class="flow" aria-live="polite">
      <div class="node">
        <span class="tag">Caller</span>
        <span class="mono">Vec&lt;i32&gt;::with_capacity(4)</span>
        <span class="sub mono">{g.layout}</span>
      </div>
      <div class="arrow" aria-hidden="true">-&gt;</div>
      <div class="node accent">
        <span class="tag">#[global_allocator]</span>
        <span class="mono">{g.op}</span>
        <span class="sub mono">allocs={g.allocs} bytes={g.bytes} deallocs={g.deallocs}</span>
      </div>
      <div class="arrow" aria-hidden="true">-&gt;</div>
      <div class="node">
        <span class="tag">System -&gt; OS heap</span>
        {#if g.heapLive}
          <span class="paper block">16 bytes (align 4) — [1, 2, _, _]</span>
        {:else}
          <span class="freed mono">{g.deallocs ? 'freed (16 bytes returned to OS)' : 'no block allocated yet'}</span>
        {/if}
      </div>
    </div>

    <p class="say" aria-live="polite">{g.say}</p>
  {:else}
    <div class="flow two" aria-live="polite">
      <div class="node">
        <span class="tag">Per-collection calls</span>
        <span class="mono">Box::new_in([1u64, 2, 3], Tracker(&amp;bytes))</span>
        <span class="mono">Vec::with_capacity_in(4, Tracker(&amp;bytes))</span>
        <span class="sub mono">Layout(24, 8) + Layout(16, 4) = 40 bytes</span>
      </div>
      <div class="node accent">
        <span class="tag">Tracker -&gt; Global (heap blocks)</span>
        <div class="blocks">
          <span class="paper block">Box: 24B (align 8)</span>
          <span class="paper block">Vec: 16B (align 4)</span>
        </div>
        <span class="sub mono">output: box=[1, 2, 3] vec=[10] tracked=40 bytes</span>
      </div>
    </div>

    <div class="compare" aria-live="polite">
      <div class="card">
        <span class="mono title">GlobalAlloc</span>
        <p>One static per binary via <code>#[global_allocator]</code>. Returns <code>*mut u8</code> (null on failure). Used by every default <code>Vec</code>, <code>Box</code>, and <code>String</code>.</p>
      </div>
      <div class="card yes">
        <span class="mono title">std::alloc::Allocator (stable 1.100.0)</span>
        <p>Passed as a value to individual collections (<code>Vec::new_in</code>, <code>Box::new_in</code>). Returns <code>Result&lt;NonNull&lt;[u8]&gt;, AllocError&gt;</code>; can hold local state like <code>&amp;AtomicUsize</code>.</p>
      </div>
    </div>

    <p class="say" aria-live="polite">
      Unlike <code>#[global_allocator]</code>, an <code>Allocator</code> implementation can borrow local state (such as <code>&amp;bytes</code>) and track only the specific collections you pass it to—leaving the rest of the program untouched.
    </p>
  {/if}
</div>

<style>
  .small-btn { font-size: 0.86rem; min-height: 2.35rem; padding: 0.3rem 0.75rem; }
  .flow {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr) auto minmax(0, 1fr);
    gap: 0.5rem;
    align-items: stretch;
  }
  .flow.two {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .node {
    background: var(--panel);
    border: 1px solid var(--line);
    border-radius: var(--radius-s);
    padding: 0.65rem 0.75rem;
    display: grid;
    gap: 0.35rem;
    align-content: start;
    font-size: 0.86rem;
    overflow-wrap: anywhere;
  }
  .node.accent { border-color: var(--good); }
  .tag { color: var(--soft); font-size: 0.78rem; }
  .sub { color: var(--soft); font-size: 0.8rem; }
  .arrow { display: flex; align-items: center; justify-content: center; color: var(--soft); font-family: var(--code); font-weight: 700; }
  .blocks { display: flex; flex-wrap: wrap; gap: 0.4rem; }
  .block {
    display: inline-block;
    padding: 0.35rem 0.55rem;
    border-radius: 4px;
    font-size: 0.82rem;
  }
  .freed {
    border: 1px dashed var(--line);
    border-radius: 4px;
    padding: 0.35rem 0.55rem;
    color: var(--soft);
    font-size: 0.8rem;
  }
  .compare {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.65rem;
  }
  .card {
    background: var(--panel);
    border: 1px solid var(--line);
    border-left: 4px solid var(--off);
    border-radius: var(--radius-s);
    padding: 0.65rem 0.75rem;
    display: grid;
    gap: 0.3rem;
    align-content: start;
  }
  .card.yes { border-left-color: var(--good); }
  .title { font-size: 0.88rem; font-weight: 700; }
  .card p { font-size: 0.88rem; color: var(--soft); }
  @media (max-width: 48rem) {
    .flow, .flow.two, .compare { grid-template-columns: minmax(0, 1fr); }
    .arrow { transform: rotate(90deg); height: 1.2rem; }
  }
</style>
