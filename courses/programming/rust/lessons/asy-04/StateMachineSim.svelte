<script lang="ts">
  // Results from real runs with rustc 1.100.1 (edition 2024) on Linux.
  // Steps through the state machine for add_two() and shows measured size_of_val for drop_before_await (16 B) vs hold_across_await (1026 B).
  interface Phase {
    poll: string;
    variant: string;
    line: number;
    fields: string[];
    result: string;
    say: string;
  }

  const phases: Phase[] = [
    {
      poll: 'Created (not polled)',
      variant: 'State::Start',
      line: 1,
      fields: ['tag: 0'],
      result: 'idle',
      say: 'Calling add_two() constructs the enum in State::Start. Neither inner StepVal future has been created yet.',
    },
    {
      poll: 'After poll 1',
      variant: 'State::WaitFirst { fut1 }',
      line: 2,
      fields: ['tag: 1', 'fut1: StepVal { ready: true, val: 10 }'],
      result: 'Poll::Pending',
      say: 'Poll 1 enters the function, builds the first StepVal, polls it (Pending), saves fut1 inside the enum, and yields.',
    },
    {
      poll: 'After poll 2',
      variant: 'State::WaitSecond { a, fut2 }',
      line: 3,
      fields: ['tag: 2', 'a: 10i32', 'fut2: StepVal { ready: true, val: 32 }'],
      result: 'Poll::Pending',
      say: 'Poll 2 resumes at State::WaitFirst, gets a = 10, builds fut2, polls it (Pending), and stores both a and fut2 across the second .await.',
    },
    {
      poll: 'After poll 3',
      variant: 'State::Done',
      line: 4,
      fields: ['tag: 3'],
      result: 'Poll::Ready(42)',
      say: 'Poll 3 gets b = 32, computes a + b = 42, transitions to State::Done, and returns Poll::Ready(42).',
    },
  ];

  const codeLines = [
    'async fn add_two() -> i32 {',
    '    let a = StepVal { ready: false, val: 10 }.await;',
    '    let b = StepVal { ready: false, val: 32 }.await;',
    '    a + b',
    '}',
  ];

  let idx = $state(0);
  const now = $derived(phases[idx]);

  type LayoutKey = 'before' | 'across';
  const layouts: Record<LayoutKey, { label: string; bytes: number; live: string[]; say: string }> = {
    before: {
      label: 'Drop [u8; 1024] before .await',
      bytes: 16,
      live: ['tag', 'sum: usize (8 B)', 'inner: YieldOnce (1 B)'],
      say: 'buf lives inside an inner block and drops before .await, so only sum (8 bytes) and the inner future sit in the enum: size_of_val = 16 bytes.',
    },
    across: {
      label: 'Hold [u8; 1024] across .await',
      bytes: 1026,
      live: ['tag', 'buf: [u8; 1024] (1024 B)', 'inner: YieldOnce (1 B)'],
      say: 'buf is still read after .await, so the compiler stores all 1,024 bytes inside the state machine enum: size_of_val = 1026 bytes.',
    },
  };

  let layout = $state<LayoutKey>('before');
  const nowLayout = $derived(layouts[layout]);
</script>

<div class="board">
  <p>Step through how <code>rustc</code> suspends and resumes an <code>async fn</code> across two <code>.await</code> points.</p>
  <div class="row" role="group" aria-label="State machine step">
    {#each phases as p, i}
      <button type="button" aria-pressed={idx === i} onclick={() => (idx = i)}>{p.poll}</button>
    {/each}
  </div>

  <div class="split">
    <div class="panel">
      <span class="label">Source</span>
      <pre class="code">{#each codeLines as l, i}<span class="ln" class:active={now.line === i + 1}>{i + 1}  {l}</span>
{/each}</pre>
    </div>

    <div class="panel">
      <span class="label">Generated enum in memory</span>
      <span class="mono variant">{now.variant}</span>
      <div class="mem">
        {#each now.fields as f}
          <span class="paper field">{f}</span>
        {/each}
      </div>
      <span class="mono soft">poll result: <b>{now.result}</b></span>
    </div>
  </div>
  <p class="say" aria-live="polite">{now.say}</p>

  <hr />

  <p>Measured <code>size_of_val(&amp;fut)</code> with <code>rustc 1.100.1</code>:</p>
  <div class="row" role="group" aria-label="Buffer lifetime">
    {#each Object.entries(layouts) as [k, v]}
      <button type="button" aria-pressed={layout === k} onclick={() => (layout = k as LayoutKey)}>{v.label}</button>
    {/each}
  </div>

  <div class="panel">
    <div class="size-top">
      <span class="mono"><b>{nowLayout.bytes} bytes</b></span>
      <span class="soft">Stored across .await</span>
    </div>
    <div class="meter"><span style:width="{Math.max((nowLayout.bytes / 1026) * 100, 2)}%"></span></div>
    <div class="mem">
      {#each nowLayout.live as item}
        <span class="paper field">{item}</span>
      {/each}
    </div>
  </div>
  <p class="say" aria-live="polite">{nowLayout.say}</p>
</div>

<style>
  .split { display: grid; grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr)); gap: 0.75rem; }
  .panel { background: var(--panel); border: 1.5px solid var(--line); border-radius: var(--radius-s); padding: 0.8rem; display: grid; gap: 0.5rem; align-content: start; min-width: 0; }
  .label { color: var(--soft); font-size: 0.85rem; }
  .code { font-size: 0.84rem; line-height: 1.55; white-space: pre-wrap; overflow-wrap: anywhere; }
  .ln { display: inline-block; width: 100%; padding: 0 0.25rem; border-radius: 3px; }
  .ln.active { background: var(--raised); border-left: 3px solid var(--good); }
  .variant { font-weight: 700; color: var(--good); overflow-wrap: anywhere; }
  .mem { display: flex; flex-wrap: wrap; gap: 0.4rem; }
  .field { padding: 0.3rem 0.55rem; border-radius: 4px; font-size: 0.82rem; overflow-wrap: anywhere; }
  .soft { color: var(--soft); font-size: 0.88rem; }
  .soft b { color: var(--ink); }
  hr { border: 0; border-top: 1px solid var(--line); margin: 0.2rem 0; }
  .size-top { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 0.4rem; }
  .meter { height: 0.6rem; background: var(--raised); border-radius: 3px; overflow: hidden; }
  .meter span { display: block; height: 100%; background: var(--good); border-radius: 3px; }
</style>
