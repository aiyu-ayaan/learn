<script lang="ts">
  // Results from real runs with rustc 1.100.1 (edition 2024) on one Linux machine.
  // All four runs use the same loops: worker 1..=5 and main 1..=3 with 1ms sleep.
  // OS thread scheduling is non-deterministic; each run shows one real observed sequence.
  interface Line {
    who: 'main' | 'worker';
    text: string;
  }
  interface Run {
    name: string;
    summary: string;
    lines: Line[];
    missed?: string[];
    say: string;
  }

  const runs: Run[] = [
    {
      name: 'No join',
      summary: 'main exits after main 3; worker stops mid-loop',
      lines: [
        { who: 'main', text: 'main 1' },
        { who: 'worker', text: 'worker 1' },
        { who: 'worker', text: 'worker 2' },
        { who: 'main', text: 'main 2' },
        { who: 'worker', text: 'worker 3' },
        { who: 'main', text: 'main 3' },
        { who: 'worker', text: 'worker 4' },
      ],
      missed: ['worker 5'],
      say: 'When main returns, the whole process ends. The spawned thread still had worker 5 left, and never got to print it.',
    },
    {
      name: 'With join: run A',
      summary: 'handle.join().unwrap() after main loop',
      lines: [
        { who: 'main', text: 'main 1' },
        { who: 'worker', text: 'worker 1' },
        { who: 'main', text: 'main 2' },
        { who: 'worker', text: 'worker 2' },
        { who: 'main', text: 'main 3' },
        { who: 'worker', text: 'worker 3' },
        { who: 'worker', text: 'worker 4' },
        { who: 'worker', text: 'worker 5' },
        { who: 'main', text: 'returned 42' },
      ],
      say: 'Here main and worker alternated one line at a time, then join held main open until worker finished and returned 42.',
    },
    {
      name: 'With join: run B',
      summary: 'Same binary, different schedule',
      lines: [
        { who: 'main', text: 'main 1' },
        { who: 'worker', text: 'worker 1' },
        { who: 'worker', text: 'worker 2' },
        { who: 'main', text: 'main 2' },
        { who: 'worker', text: 'worker 3' },
        { who: 'main', text: 'main 3' },
        { who: 'worker', text: 'worker 4' },
        { who: 'worker', text: 'worker 5' },
        { who: 'main', text: 'returned 42' },
      ],
      say: 'Same compiled program, different run. The operating system woke worker 2 before main 2. Every line still arrived because of join.',
    },
    {
      name: 'Join before loop',
      summary: 'handle.join().unwrap() moved above main loop',
      lines: [
        { who: 'worker', text: 'worker 1' },
        { who: 'worker', text: 'worker 2' },
        { who: 'worker', text: 'worker 3' },
        { who: 'worker', text: 'worker 4' },
        { who: 'worker', text: 'worker 5' },
        { who: 'main', text: 'main 1' },
        { who: 'main', text: 'main 2' },
        { who: 'main', text: 'main 3' },
        { who: 'main', text: 'returned 42' },
      ],
      say: 'Joining before main starts its own loop forces main to wait until worker finishes all five lines. The two loops no longer overlap.',
    },
  ];

  let at = $state(0);
  const now = $derived(runs[at]);
</script>

<div class="board">
  <p>Choose a real run to see how the two threads interleaved.</p>
  <div class="row" role="group" aria-label="Observed thread runs">
    {#each runs as r, i}
      <button type="button" class="mono" aria-pressed={at === i} onclick={() => (at = i)}>{r.name}</button>
    {/each}
  </div>

  <p class="meta mono" aria-live="polite">{now.summary}</p>

  <ol class="timeline" aria-label="Printed lines in observed order">
    {#each now.lines as line, idx}
      <li class:worker={line.who === 'worker'}>
        <span class="step mono">{idx + 1}</span>
        <span class="badge mono">{line.who}</span>
        <span class="out mono">{line.text}</span>
      </li>
    {/each}
    {#if now.missed}
      {#each now.missed as text}
        <li class="missed">
          <span class="step mono">-</span>
          <span class="badge mono">cut off</span>
          <span class="out mono">{text}</span>
        </li>
      {/each}
    {/if}
  </ol>

  <p class="say" aria-live="polite">{now.say}</p>
  <p class="small">Real runs with rustc 1.100.1 on one machine. Thread scheduling is non-deterministic, so your machine may print another interleaving.</p>
</div>

<style>
  .meta { color: var(--soft); font-size: 0.95rem; }
  .timeline { list-style: none; margin: 0; padding: 0; display: grid; gap: 0.35rem; }
  .timeline li {
    margin: 0 !important;
    display: grid;
    grid-template-columns: 1.75rem 5.25rem minmax(0, 1fr);
    gap: 0.5rem;
    align-items: center;
    padding: 0.45rem 0.65rem;
    border-radius: var(--radius-s);
    background: var(--panel);
    border: 1px solid var(--line);
    border-left: 4px solid var(--shared-on-mat);
  }
  .timeline li.worker {
    border-left-color: var(--good);
    background: var(--raised);
  }
  .timeline li.missed {
    border-style: dashed;
    border-left-style: dashed;
    border-left-color: var(--off);
    background: transparent;
    color: var(--off);
  }
  .step { color: var(--soft); font-size: 0.85rem; }
  .badge { font-size: 0.85rem; font-weight: 700; }
  .out { overflow-wrap: anywhere; }
  .small { color: var(--soft); font-size: 0.9rem; }
</style>
