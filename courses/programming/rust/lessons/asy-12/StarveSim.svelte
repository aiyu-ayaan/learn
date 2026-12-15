<script lang="ts">
  // Numbers from real runs with rustc 1.100.1 (edition 2024) and tokio 1.54.1 on a current_thread runtime.
  // One run on one machine: exact milliseconds vary, the order and starvation gap do not.
  interface TimingCase {
    id: string;
    label: string;
    aLabel: string;
    aStart: number;
    aEnd: number;
    bLabel: string;
    bStart: number;
    bEnd: number;
    output: string;
    say: string;
  }

  const timings: TimingCase[] = [
    {
      id: 'std',
      label: 'std::thread::sleep',
      aLabel: 'Task A (blocks OS thread 0..80 ms)',
      aStart: 0,
      aEnd: 80,
      bLabel: 'Task B (starved until 80 ms, done 91 ms)',
      bStart: 80,
      bEnd: 91,
      output: 'std_sleep: task A done at 80 ms\nstd_sleep: task B done at 91 ms',
      say: 'std::thread::sleep puts the single Tokio worker thread to sleep for 80 ms. Task B cannot even start its 10 ms timer until Task A finishes, so B ends at 91 ms.',
    },
    {
      id: 'tokio',
      label: 'tokio::time::sleep',
      aLabel: 'Task A (yields, done 82 ms)',
      aStart: 0,
      aEnd: 82,
      bLabel: 'Task B (runs concurrently, done 11 ms)',
      bStart: 0,
      bEnd: 11,
      output: 'tokio_sleep: task B done at 11 ms\ntokio_sleep: task A done at 82 ms',
      say: 'tokio::time::sleep registers a timer and returns Poll::Pending right away. The worker thread immediately polls Task B, which finishes at 11 ms.',
    },
    {
      id: 'blocking',
      label: 'spawn_blocking',
      aLabel: 'Task A (blocking pool, done 80 ms)',
      aStart: 0,
      aEnd: 80,
      bLabel: 'Task B (worker stays free, done 11 ms)',
      bStart: 0,
      bEnd: 11,
      output: 'spawn_blocking: task B done at 11 ms\nspawn_blocking: task A done at 80 ms',
      say: 'spawn_blocking moves std::thread::sleep onto Tokio\'s dedicated blocking thread pool. The async worker thread stays free and finishes Task B at 11 ms.',
    },
  ];

  const yields = [
    {
      id: 'no',
      label: 'No yield_now()',
      steps: ['A1', 'A2', 'A3', 'B1', 'B2', 'B3'],
      say: 'Without an .await point inside the loop, Task A holds the worker thread until all 3 steps finish. Task B runs only afterward.',
    },
    {
      id: 'yes',
      label: 'With yield_now().await',
      steps: ['A1', 'B1', 'B2', 'A2', 'A3', 'B3'],
      say: 'yield_now().await hands the worker thread back to the scheduler so Task B gets turns between Task A\'s steps.',
    },
  ];

  let tIdx = $state(0);
  let yIdx = $state(0);
  const t = $derived(timings[tIdx]);
  const y = $derived(yields[yIdx]);
  const pct = (ms: number) => ((ms / 100) * 100).toFixed(1);
</script>

<div class="board">
  <p>Two tasks on one <span class="mono">current_thread</span> Tokio worker: Task A needs 80 ms, Task B needs 10 ms.</p>
  <div class="row" role="group" aria-label="Sleep strategy">
    {#each timings as item, i}
      <button type="button" class="mono" aria-pressed={tIdx === i} onclick={() => (tIdx = i)}>{item.label}</button>
    {/each}
  </div>

  <div class="chart" role="img" aria-label="{t.aLabel}; {t.bLabel}.">
    <div class="track-row">
      <span class="label">{t.aLabel}</span>
      <div class="rail">
        <div class="bar a" style:left="{pct(t.aStart)}%" style:width="{pct(t.aEnd - t.aStart)}%">
          <span class="mono">{t.aEnd} ms</span>
        </div>
      </div>
    </div>
    <div class="track-row">
      <span class="label">{t.bLabel}</span>
      <div class="rail">
        <div class="bar b" class:starved={t.id === 'std'} style:left="{pct(t.bStart)}%" style:width="{pct(t.bEnd - t.bStart)}%">
          <span class="mono">{t.bEnd} ms</span>
        </div>
      </div>
    </div>
    <div class="axis mono"><span>0 ms</span><span>50 ms</span><span>100 ms</span></div>
  </div>

  <pre class="out">{t.output}</pre>
  <p class="say" aria-live="polite">{t.say}</p>

  <p>Two CPU loops on the same worker thread: does Task B get a turn?</p>
  <div class="row" role="group" aria-label="Cooperative yielding">
    {#each yields as item, i}
      <button type="button" class="mono" aria-pressed={yIdx === i} onclick={() => (yIdx = i)}>{item.label}</button>
    {/each}
  </div>
  <div class="steps" aria-live="polite">
    {#each y.steps as s}
      <span class="chip mono" class:taskb={s.startsWith('B')}>{s}</span>
    {/each}
  </div>
  <p class="say" aria-live="polite">{y.say}</p>
  <p class="small">Measured on one machine with tokio 1.54.1. Exact milliseconds vary per run; the order does not.</p>
</div>

<style>
  .chart { display: grid; gap: 0.6rem; }
  .track-row { display: grid; gap: 0.25rem; }
  .label { font-size: 0.88rem; color: var(--soft); }
  .rail { position: relative; height: 2rem; background: var(--panel); border: 1px solid var(--line); border-radius: 4px; overflow: hidden; }
  .bar { position: absolute; top: 2px; bottom: 2px; border-radius: 3px; display: flex; align-items: center; justify-content: flex-end; padding: 0 0.4rem; font-size: 0.78rem; font-weight: 700; min-width: 3.6rem; white-space: nowrap; }
  .bar.a { background: var(--raised); border: 1.5px solid var(--line); color: var(--ink); }
  .bar.b { background: var(--panel); border: 1.5px solid var(--good); color: var(--good); }
  .bar.b.starved { border-color: var(--owner); color: var(--owner); }
  .axis { display: flex; justify-content: space-between; font-size: 0.78rem; color: var(--soft); }
  .out { background: var(--panel); border: 1px solid var(--line); border-radius: var(--radius-s); padding: 0.6rem 0.8rem; font-size: 0.88rem; line-height: 1.5; white-space: pre-wrap; overflow-wrap: anywhere; }
  .steps { display: flex; flex-wrap: wrap; gap: 0.4rem; }
  .chip { background: var(--raised); border: 1.5px solid var(--line); border-radius: 4px; padding: 0.25rem 0.55rem; font-size: 0.9rem; font-weight: 700; }
  .chip.taskb { border-color: var(--good); color: var(--good); }
  .small { color: var(--soft); font-size: 0.88rem; }
</style>
