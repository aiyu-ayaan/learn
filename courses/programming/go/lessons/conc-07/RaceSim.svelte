<script lang="ts">
  // Interactive interleaving simulator showing how two goroutines running count++ lose an increment.
  let count = $state(0);
  let g1Reg = $state<number | null>(null);
  let g2Reg = $state<number | null>(null);
  let g1Step = $state(0); // 0=idle, 1=read, 2=add, 3=wrote
  let g2Step = $state(0);
  let say = $state('count starts at 0. Step Goroutine 1 and Goroutine 2 in different orders to see a lost update.');

  function stepG1() {
    if (g1Step === 0) {
      g1Reg = count;
      g1Step = 1;
      say = `G1 read count (${g1Reg}) into its local register.`;
    } else if (g1Step === 1) {
      g1Reg = (g1Reg ?? 0) + 1;
      g1Step = 2;
      say = `G1 computed ${g1Reg} locally. count in memory is still ${count}.`;
    } else if (g1Step === 2) {
      count = g1Reg ?? count;
      g1Step = 3;
      say = `G1 wrote ${count} back to count.`;
    }
  }

  function stepG2() {
    if (g2Step === 0) {
      g2Reg = count;
      g2Step = 1;
      say = `G2 read count (${g2Reg}) into its local register.`;
    } else if (g2Step === 1) {
      g2Reg = (g2Reg ?? 0) + 1;
      g2Step = 2;
      say = `G2 computed ${g2Reg} locally. count in memory is still ${count}.`;
    } else if (g2Step === 2) {
      count = g2Reg ?? count;
      g2Step = 3;
      say = `G2 wrote ${count} back to count.${g1Step === 3 && count === 1 ? ' Both ran count++, yet count is 1—one update was lost!' : ''}`;
    }
  }

  function reset() {
    count = 0;
    g1Reg = null;
    g2Reg = null;
    g1Step = 0;
    g2Step = 0;
    say = 'count starts at 0. Step Goroutine 1 and Goroutine 2 in different orders to see a lost update.';
  }

  const label = (s: number, reg: number | null) =>
    s === 0 ? 'ready to read count' : s === 1 ? `read ${reg}` : s === 2 ? `computed ${reg}, ready to write` : 'done';
</script>

<div class="board">
  <div class="row">
    <button type="button" disabled={g1Step === 3} onclick={stepG1}>Step G1 (count++)</button>
    <button type="button" disabled={g2Step === 3} onclick={stepG2}>Step G2 (count++)</button>
    <button type="button" onclick={reset}>Reset</button>
  </div>

  <div class="mem">
    <span class="label">Shared memory: count =</span>
    <span class="paper cell mono" aria-live="polite">{count}</span>
  </div>

  <div class="lanes">
    <div class="lane">
      <p class="name mono">Goroutine 1</p>
      <p class="mono" aria-live="polite">{label(g1Step, g1Reg)}</p>
    </div>
    <div class="lane">
      <p class="name mono">Goroutine 2</p>
      <p class="mono" aria-live="polite">{label(g2Step, g2Reg)}</p>
    </div>
  </div>

  <p class="say" aria-live="polite">{say}</p>
</div>

<style>
  .mem { display: flex; align-items: center; gap: 0.75rem; }
  .label { color: var(--soft); }
  .cell { display: grid; place-items: center; width: 3rem; height: 2.4rem; border-radius: var(--radius-s); font-size: 1.15rem; }
  .lanes { display: grid; gap: 0.75rem; grid-template-columns: repeat(auto-fit, minmax(12rem, 1fr)); }
  .lane { border: 1.5px solid var(--line); border-radius: var(--radius-s); padding: 0.75rem 1rem; display: grid; gap: 0.35rem; }
  .name { color: var(--soft); font-size: 0.9rem; }
  button:disabled { opacity: 0.45; cursor: default; }
</style>
