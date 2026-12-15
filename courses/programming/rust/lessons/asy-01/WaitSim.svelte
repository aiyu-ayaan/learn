<script lang="ts">
  // Results from real runs with rustc 1.100.1 (edition 2024) and tokio 1.54.2 on Linux.
  // Compares four 80 ms waits run sequentially, on 4 OS threads, and as 4 async tasks on 1 thread.
  type Mode = 'seq' | 'threads' | 'async';

  interface Lane {
    label: string;
    bars: { name: string; start: number; width: number; kind: 'work' | 'wait' }[];
  }

  const modes: Record<
    Mode,
    {
      label: string;
      measured: string;
      threadsUsed: string;
      kind: string;
      lanes: Lane[];
      say: string;
    }
  > = {
    seq: {
      label: 'Sequential (1 thread)',
      measured: '320 ms',
      threadsUsed: '1 OS thread',
      kind: 'Neither concurrent nor parallel',
      lanes: [
        {
          label: 'Thread 1',
          bars: [
            { name: 'A (80 ms)', start: 0, width: 25, kind: 'wait' },
            { name: 'B (80 ms)', start: 25, width: 25, kind: 'wait' },
            { name: 'C (80 ms)', start: 50, width: 25, kind: 'wait' },
            { name: 'D (80 ms)', start: 75, width: 25, kind: 'wait' },
          ],
        },
      ],
      say: 'Each std::thread::sleep blocks the single OS thread. Task B cannot even start its timer until A wakes up, so four 80 ms waits take 320 ms.',
    },
    threads: {
      label: '4 OS threads',
      measured: '80 ms',
      threadsUsed: '4 OS threads',
      kind: 'Parallel (and concurrent)',
      lanes: [
        { label: 'Thread 1', bars: [{ name: 'A (80 ms)', start: 0, width: 25, kind: 'wait' }] },
        { label: 'Thread 2', bars: [{ name: 'B (80 ms)', start: 0, width: 25, kind: 'wait' }] },
        { label: 'Thread 3', bars: [{ name: 'C (80 ms)', start: 0, width: 25, kind: 'wait' }] },
        { label: 'Thread 4', bars: [{ name: 'D (80 ms)', start: 0, width: 25, kind: 'wait' }] },
      ],
      say: 'All four sleeps overlap across four OS threads and finish in 80 ms. That works for four tasks, though every OS thread needs its own stack and kernel scheduling.',
    },
    async: {
      label: '4 async tasks (1 thread)',
      measured: '81 ms',
      threadsUsed: '1 OS thread',
      kind: 'Concurrent on 1 thread',
      lanes: [
        {
          label: 'Thread 1 (runtime)',
          bars: [
            { name: 'start A-D', start: 0, width: 4, kind: 'work' },
            { name: 'all 4 waiting in OS timer', start: 4, width: 21, kind: 'wait' },
            { name: 'finish', start: 25, width: 3, kind: 'work' },
          ],
        },
      ],
      say: 'On Tokio current_thread, one OS thread starts all four timers, parks while all four wait together, and resumes each when ready: 81 ms total on 1 OS thread.',
    },
  };

  let mode = $state<Mode>('seq');
  let tick = $state(0);
  const ticks = [0, 80, 160, 240, 320];
  const now = $derived(modes[mode]);

  function pick(next: Mode) {
    mode = next;
    tick = 0;
  }

  function stepTick() {
    tick = (tick + 1) % ticks.length;
  }

  const timeMs = $derived(ticks[tick]);
  const tickNote = $derived.by(() => {
    if (mode === 'seq') {
      if (timeMs === 0) return 'At 0 ms: Thread 1 starts task A and blocks in sleep.';
      if (timeMs === 80) return 'At 80 ms: A finishes. B begins its 80 ms wait.';
      if (timeMs === 160) return 'At 160 ms: B finishes. C begins its 80 ms wait.';
      if (timeMs === 240) return 'At 240 ms: C finishes. D begins its 80 ms wait.';
      return 'At 320 ms: D finishes. Total elapsed: 320 ms.';
    }
    if (mode === 'threads') {
      if (timeMs === 0) return 'At 0 ms: All 4 OS threads start their 80 ms sleep together.';
      return `At ${timeMs} ms: All 4 threads finished at 80 ms; 4 OS threads were created.`;
    }
    if (timeMs === 0) return 'At 0 ms: The single runtime thread starts A, B, C and D, then yields while all four timers run.';
    return `At ${timeMs} ms: All 4 async tasks finished at ~81 ms on the same single OS thread.`;
  });
</script>

<div class="board">
  <p>Compare how four 80 ms waits run across models. Pick a model, or advance the clock.</p>
  <div class="row" role="group" aria-label="Execution model">
    {#each Object.entries(modes) as [k, v]}
      <button type="button" aria-pressed={mode === k} onclick={() => pick(k as Mode)}>{v.label}</button>
    {/each}
  </div>

  <div class="meta">
    <div class="stat"><span class="label">Measured wall time</span><span class="mono val">{now.measured}</span></div>
    <div class="stat"><span class="label">OS threads</span><span class="mono val">{now.threadsUsed}</span></div>
    <div class="stat"><span class="label">Model</span><span class="val">{now.kind}</span></div>
  </div>

  <div class="timeline" role="img" aria-label="{now.label}: {now.measured} using {now.threadsUsed}">
    <div class="axis mono">
      <span>0 ms</span>
      <span>80 ms</span>
      <span>160 ms</span>
      <span>240 ms</span>
      <span>320 ms</span>
    </div>
    {#each now.lanes as lane}
      <div class="lane">
        <span class="lane-label mono">{lane.label}</span>
        <div class="track-wrap">
          <div class="cursor" style:left="{(timeMs / 320) * 100}%"></div>
          {#each lane.bars as bar}
            <div
              class="bar"
              class:work={bar.kind === 'work'}
              style:left="{bar.start}%"
              style:width="{bar.width}%"
              title={bar.name}
            >
              <span>{bar.name}</span>
            </div>
          {/each}
        </div>
      </div>
    {/each}
  </div>

  <div class="row" role="group" aria-label="Clock">
    <button type="button" onclick={stepTick}>Advance clock ({timeMs} ms)</button>
    <button type="button" onclick={() => (tick = 0)}>Reset clock</button>
  </div>

  <p class="say" aria-live="polite">{tickNote} {now.say}</p>
  <p class="small">Measured on Linux with rustc 1.100.1 and tokio 1.54.2 (one run on one machine).</p>
</div>

<style>
  .meta { display: grid; grid-template-columns: repeat(auto-fit, minmax(9rem, 1fr)); gap: 0.5rem; }
  .stat { background: var(--panel); border: 1.5px solid var(--line); border-radius: var(--radius-s); padding: 0.55rem 0.75rem; display: grid; gap: 0.15rem; min-width: 0; }
  .label { color: var(--soft); font-size: 0.85rem; }
  .val { font-weight: 700; font-size: 0.96rem; overflow-wrap: anywhere; }
  .timeline { background: var(--panel); border: 1.5px solid var(--line); border-radius: var(--radius-s); padding: 0.8rem; display: grid; gap: 0.6rem; }
  .axis { display: flex; justify-content: space-between; font-size: 0.78rem; color: var(--soft); gap: 0.25rem; }
  .lane { display: grid; gap: 0.25rem; }
  .lane-label { font-size: 0.84rem; color: var(--soft); }
  .track-wrap { position: relative; height: 2.2rem; background: var(--raised); border-radius: 4px; overflow: hidden; }
  .cursor { position: absolute; top: 0; bottom: 0; width: 2px; background: var(--focus); z-index: 2; }
  .bar { position: absolute; top: 3px; bottom: 3px; background: var(--page); border: 1.5px solid var(--good); border-radius: 3px; display: flex; align-items: center; padding: 0 0.3rem; min-width: 0; overflow: hidden; }
  .bar.work { background: var(--good); color: var(--page); border-color: var(--good); }
  .bar span { font-family: var(--code); font-size: 0.74rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .small { color: var(--soft); font-size: 0.88rem; }
</style>
