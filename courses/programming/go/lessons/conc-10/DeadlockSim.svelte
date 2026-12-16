<script lang="ts">
  // Interactive deadlock simulator: lock-order cycle vs consistent lock order, plus nil channel.
  type Mode = 'cycle' | 'ordered' | 'nilchan';
  let mode = $state<Mode>('cycle');
  let step = $state(0);

  const scenarios: Record<Mode, { g1: string; g2: string; lockA: string; lockB: string; say: string }[]> = {
    cycle: [
      { g1: 'ready', g2: 'ready', lockA: 'free', lockB: 'free', say: 'main locks A first; goroutine 17 locks B first.' },
      { g1: 'holds A, wants B', g2: 'holds B, wants A', lockA: 'main', lockB: 'goroutine 17', say: 'Each holds what the other needs: a lock-order cycle.' },
      { g1: 'blocked on B', g2: 'blocked on A', lockA: 'main', lockB: 'goroutine 17', say: 'Deadlock! Neither goroutine can ever unlock.' },
    ],
    ordered: [
      { g1: 'ready', g2: 'ready', lockA: 'free', lockB: 'free', say: 'Both goroutines lock A before B.' },
      { g1: 'holds A, then B', g2: 'waiting for A', lockA: 'main', lockB: 'main', say: 'main acquires A and B, then releases both.' },
      { g1: 'done', g2: 'holds A and B -> done', lockA: 'free', lockB: 'free', say: 'No cycle exists, so goroutine 17 acquires A then B and finishes.' },
    ],
    nilchan: [
      { g1: 'var ch chan int (nil)', g2: '—', lockA: '—', lockB: '—', say: 'ch is a nil channel (never made with make).' },
      { g1: 'blocked forever on <-ch', g2: '—', lockA: '—', lockB: '—', say: 'Sending or receiving on a nil channel blocks forever. With no other goroutine, Go reports deadlock.' },
    ],
  };

  const frames = $derived(scenarios[mode]);
  const now = $derived(frames[step]);

  function setMode(m: Mode) {
    mode = m;
    step = 0;
  }
</script>

<div class="board">
  <div class="row" role="group" aria-label="Deadlock scenario">
    <button type="button" aria-pressed={mode === 'cycle'} onclick={() => setMode('cycle')}>Lock cycle</button>
    <button type="button" aria-pressed={mode === 'ordered'} onclick={() => setMode('ordered')}>Same order (fixed)</button>
    <button type="button" aria-pressed={mode === 'nilchan'} onclick={() => setMode('nilchan')}>Nil channel</button>
  </div>

  <div class="grid">
    <div class="box"><span class="label mono">goroutine 1 (main)</span><span class="mono val" aria-live="polite">{now.g1}</span></div>
    <div class="box"><span class="label mono">goroutine 17</span><span class="mono val" aria-live="polite">{now.g2}</span></div>
    <div class="box"><span class="label mono">Mutex A</span><span class="mono val" aria-live="polite">{now.lockA}</span></div>
    <div class="box"><span class="label mono">Mutex B</span><span class="mono val" aria-live="polite">{now.lockB}</span></div>
  </div>

  <div class="row">
    <button type="button" disabled={step === 0} onclick={() => (step -= 1)}>Back</button>
    <button type="button" disabled={step === frames.length - 1} onclick={() => (step += 1)}>Next</button>
    <button type="button" onclick={() => (step = 0)}>Reset</button>
    <span class="mono count" aria-live="polite">Step {step + 1} of {frames.length}</span>
  </div>

  <p class="say" aria-live="polite">{now.say}</p>
</div>

<style>
  .grid { display: grid; gap: 0.65rem; grid-template-columns: repeat(auto-fit, minmax(11rem, 1fr)); }
  .box { border: 1.5px solid var(--line); border-radius: var(--radius-s); padding: 0.65rem 0.9rem; display: grid; gap: 0.25rem; }
  .label { color: var(--soft); font-size: 0.85rem; }
  .val { font-weight: 700; }
  .count { color: var(--soft); margin-left: auto; }
  button:disabled { opacity: 0.45; cursor: default; }
</style>
