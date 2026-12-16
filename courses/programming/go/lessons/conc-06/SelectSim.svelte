<script lang="ts">
  // Interactive select simulator: toggle which channels are ready and whether default exists, then run select.
  let ch1Ready = $state(false);
  let timeoutReady = $state(true);
  let hasDefault = $state(false);
  let choice = $state('press Run select');
  let say = $state('Toggle which cases are ready, then run select.');

  function runSelect() {
    if (ch1Ready && timeoutReady) {
      choice = 'case msg := <-ch (or timeout — picked at random)';
      say = 'Both cases were ready at once, so select chose one uniformly at random.';
    } else if (ch1Ready) {
      choice = 'case msg := <-ch  ->  "got: ready"';
      say = 'Only ch was ready, so select took that branch.';
    } else if (timeoutReady) {
      choice = 'case <-time.After(10ms)  ->  "timed out"';
      say = 'ch was not ready when the timer fired, so select took the timeout branch.';
    } else if (hasDefault) {
      choice = 'default  ->  "nothing ready"';
      say = 'No channel was ready, so select ran default right away without blocking.';
    } else {
      choice = '(blocked waiting for any case)';
      say = 'No channel is ready and there is no default, so select blocks until one case can run.';
    }
  }
</script>

<div class="board">
  <div class="row" role="group" aria-label="Ready cases">
    <button type="button" class="mono" aria-pressed={ch1Ready} onclick={() => (ch1Ready = !ch1Ready)}>
      ch ready: {ch1Ready ? 'yes' : 'no'}
    </button>
    <button type="button" class="mono" aria-pressed={timeoutReady} onclick={() => (timeoutReady = !timeoutReady)}>
      timeout ready: {timeoutReady ? 'yes' : 'no'}
    </button>
    <button type="button" class="mono" aria-pressed={hasDefault} onclick={() => (hasDefault = !hasDefault)}>
      default branch: {hasDefault ? 'on' : 'off'}
    </button>
  </div>

  <div class="row">
    <button type="button" onclick={runSelect}>Run select</button>
  </div>

  <div class="out">
    <span class="label">Chosen branch:</span>
    <span class="mono result" aria-live="polite">{choice}</span>
  </div>

  <p class="say" aria-live="polite">{say}</p>
</div>

<style>
  .out { display: flex; flex-wrap: wrap; gap: 0.5rem; align-items: baseline; }
  .label { color: var(--soft); }
  .result { font-weight: 700; }
</style>
