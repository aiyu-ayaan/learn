<script lang="ts">
  // Numbers from two real runs with pprof 0.15.0 (1000 samples per second) and one run with dhat 0.3.3.
  // The sample counts are the titles of the two flame.svg files. One run on one machine.
  type Part = { name: string; samples: number; note?: string };
  const runs: Record<string, { label: string; total: number; parts: Part[]; say: string }> = {
    never: {
      label: 'slow_sort has #[inline(never)]',
      total: 489,
      parts: [
        { name: 'make', samples: 193 },
        { name: 'parse', samples: 33 },
        { name: 'slow_sort', samples: 263 },
      ],
      say: 'slow_sort is the widest box. A sort of 20,000 numbers by swapping neighbours took more samples than making and parsing 2,000,000 lines.',
    },
    inlined: {
      label: 'slow_sort inlined',
      total: 381,
      parts: [
        { name: 'make', samples: 181 },
        { name: 'parse', samples: 200 },
      ],
      say: 'The same program, with the attribute removed. slow_sort has no box. Its work is in the profile, but under other names: parse went from 33 to 200 samples, and the program did nothing new in parse.',
    },
  };
  const heaps = {
    plus: { label: 'out = out + w + " "', blocks: [8, 16, 32, 64], say: 'The string grew four times, and each growth is a new allocation: 8, 16, 32 and 64 bytes. dhat counted 4 allocations and 120 bytes.' },
    capacity: { label: 'String::with_capacity(64)', blocks: [64], say: 'The room is reserved once. dhat counted 1 allocation and 64 bytes. The words fit, so the string never grows.' },
  };
  let run = $state<'never' | 'inlined'>('never');
  let heap = $state<'plus' | 'capacity'>('plus');
  const now = $derived(runs[run]);
  const h = $derived(heaps[heap]);
  const pct = (n: number, total: number) => ((100 * n) / total).toFixed(2);
</script>

<div class="board">
  <p>Where do the samples go? Choose a run.</p>
  <div class="row" role="group" aria-label="Run">
    {#each Object.entries(runs) as [key, r]}<button type="button" class="mono" aria-pressed={run === key} onclick={() => (run = key as typeof run)}>{r.label}</button>{/each}
  </div>
  <div class="flame" role="img" aria-label="Flame graph: main is 100 percent, and above it the boxes {now.parts.map((p) => `${p.name} ${pct(p.samples, now.total)} percent`).join(', ')}.">
    <div class="level">
      {#each now.parts as p}<div class="box" class:wide={p.name === 'slow_sort'} style:width="{pct(p.samples, now.total)}%" title="{p.name}: {p.samples} samples"><span>{p.name}</span></div>{/each}
    </div>
    <div class="level"><div class="box main" style:width="100%"><span>main</span></div></div>
  </div>
  <ul>
    {#each now.parts as p}<li class="mono"><b>{p.name}</b> {p.samples} samples, {pct(p.samples, now.total)}%</li>{/each}
    <li class="mono"><b>main</b> {now.total} samples, 100%</li>
  </ul>
  <p class="say" aria-live="polite">{now.say}</p>

  <p>Where do the allocations go? Choose a way to build the string.</p>
  <div class="row" role="group" aria-label="String building">
    {#each Object.entries(heaps) as [key, v]}<button type="button" class="mono" aria-pressed={heap === key} onclick={() => (heap = key as typeof heap)}>{v.label}</button>{/each}
  </div>
  <div class="heap" role="img" aria-label="{h.blocks.length} allocations of {h.blocks.join(', ')} bytes">
    {#each h.blocks as b}<span class="paper" style:width="{(100 * b) / 120}%" title="{b} bytes">{b}</span>{/each}
  </div>
  <p class="say" aria-live="polite">{h.say}</p>
  <p class="small">One run on one machine. Sample counts differ in every run; the allocation counts do not.</p>
</div>

<style>
  .flame { display: grid; gap: 3px; }
  .level { display: flex; gap: 2px; min-height: 2.6rem; }
  .box { background: var(--raised); border: 1.5px solid var(--line); border-radius: 3px; min-width: 0; overflow: hidden; display: flex; align-items: center; padding: 0 0.4rem; }
  .box span { font-family: var(--code); font-size: 0.9rem; white-space: nowrap; overflow: hidden; text-overflow: clip; }
  .box.wide { border-color: var(--good); }
  .box.main { background: var(--panel); }
  ul { list-style: none; margin: 0; padding: 0; display: grid; gap: 2px; }
  li { margin: 0 !important; }
  .heap { display: flex; gap: 4px; min-height: 3rem; }
  .heap span { display: flex; align-items: center; justify-content: center; border-radius: 3px; min-width: 0; padding: 0.4rem 0; }
  .small { color: var(--soft); font-size: 0.9rem; }
</style>
