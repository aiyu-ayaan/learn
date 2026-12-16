<script lang="ts">
  let value = $state(10);
  let t1Expect = $state(10);
  let t2Expect = $state(10);
  let say = $state('Both threads read 10. Pick which thread runs compareAndSet(10, 11) first.');

  function cas(thread: 1 | 2) {
    const expect = thread === 1 ? t1Expect : t2Expect;
    if (value === expect) {
      value = expect + 1;
      if (thread === 1) t1Expect = value;
      else t2Expect = value;
      say = `Thread ${thread}: compareAndSet(${expect}, ${expect + 1}) returned true. Value is now ${value}.`;
    } else {
      if (thread === 1) t1Expect = value;
      else t2Expect = value;
      say = `Thread ${thread}: compareAndSet(${expect}, ${expect + 1}) returned false because value was ${value}. It re-reads ${value} to retry.`;
    }
  }

  function reset() {
    value = 10;
    t1Expect = 10;
    t2Expect = 10;
    say = 'Reset. Both threads read 10 again.';
  }
</script>

<div class="board">
  <div class="cards" aria-live="polite">
    <div class="paper"><b>AtomicInteger</b><span class="mono big">{value}</span></div>
    <div class="paper"><b>Thread 1 expects</b><span class="mono">{t1Expect}</span></div>
    <div class="paper"><b>Thread 2 expects</b><span class="mono">{t2Expect}</span></div>
  </div>
  <div class="row">
    <button type="button" class="mono" onclick={() => cas(1)}>T1: compareAndSet({t1Expect}, {t1Expect + 1})</button>
    <button type="button" class="mono" onclick={() => cas(2)}>T2: compareAndSet({t2Expect}, {t2Expect + 1})</button>
    <button type="button" onclick={reset}>Reset</button>
  </div>
  <p class="say" aria-live="polite">{say}</p>
</div>

<style>
  .cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 0.75rem; }
  .paper { padding: 0.75rem; display: flex; flex-direction: column; gap: 0.35rem; }
  .big { font-size: 1.4rem; font-weight: 700; }
</style>
