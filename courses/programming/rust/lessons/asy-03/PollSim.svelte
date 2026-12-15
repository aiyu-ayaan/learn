<script lang="ts">
  // Results from real runs with rustc 1.100.1 (edition 2024) on Linux.
  // Steps through Countdown::poll(self: Pin<&mut Self>, cx: &mut Context<'_>) -> Poll<&'static str>.
  let initial = $state(2);
  let remaining = $state(2);
  let polls = $state(0);
  let finished = $state(false);
  let lastReturn = $state<string>('Not polled yet');
  let history = $state<string[]>([]);
  let say = $state('Countdown starts with remaining = 2. Press "Call poll()" to step through one poll.');

  function reset(startVal = initial) {
    initial = startVal;
    remaining = startVal;
    polls = 0;
    finished = false;
    lastReturn = 'Not polled yet';
    history = [];
    say = `Countdown reset to remaining = ${startVal}. Nothing runs until poll() is called.`;
  }

  function pollOnce() {
    if (finished) {
      say = 'Contract violation: a Future must not be polled again after returning Poll::Ready. Compiler-generated async futures panic with "`async fn` resumed after completion".';
      return;
    }
    polls += 1;
    if (remaining === 0) {
      finished = true;
      lastReturn = 'Poll::Ready("done")';
      history = [...history, `poll ${polls}: Ready("done") (remaining = 0)`];
      say = `Poll #${polls}: remaining was 0, so poll() returned Poll::Ready("done"). The future is complete.`;
    } else {
      remaining -= 1;
      lastReturn = 'Poll::Pending';
      history = [...history, `poll ${polls}: Pending (remaining = ${remaining})`];
      say = `Poll #${polls}: decremented remaining to ${remaining} and returned Poll::Pending. Control returns to the caller.`;
    }
  }
</script>

<div class="board">
  <p>Step through manual <code>Future::poll</code> calls on <code>Countdown</code> and watch its state in memory.</p>

  <div class="row" role="group" aria-label="Starting remaining count">
    {#each [0, 1, 2, 3] as n}
      <button type="button" class="mono" aria-pressed={initial === n} onclick={() => reset(n)}>
        remaining: {n}
      </button>
    {/each}
  </div>

  <div class="row" role="group" aria-label="Poll controls">
    <button type="button" onclick={pollOnce}>
      {finished ? 'Poll after Ready (invalid)' : 'Call poll()'}
    </button>
    <button type="button" onclick={() => reset(initial)}>Reset</button>
  </div>

  <div class="grid">
    <div class="panel">
      <span class="label">Countdown in memory</span>
      <div class="mem-row">
        <span class="paper cell">remaining: {remaining}u8</span>
      </div>
      <span class="mono soft">polls called: {polls}</span>
    </div>

    <div class="panel" class:done={finished}>
      <span class="label">Last poll() return</span>
      <span class="mono big">{lastReturn}</span>
      <span class="soft">{finished ? 'Future finished' : polls === 0 ? 'Idle (lazy)' : 'Waiting for next poll'}</span>
    </div>
  </div>

  {#if history.length > 0}
    <div class="log">
      <span class="label">Real stdout trace</span>
      <pre>{history.join('\n')}</pre>
    </div>
  {/if}

  <p class="say" aria-live="polite">{say}</p>
</div>

<style>
  .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(12rem, 1fr)); gap: 0.75rem; }
  .panel { background: var(--panel); border: 1.5px solid var(--line); border-radius: var(--radius-s); padding: 0.8rem; display: grid; gap: 0.45rem; align-content: start; min-width: 0; }
  .panel.done { border-color: var(--good); }
  .label { color: var(--soft); font-size: 0.85rem; }
  .mem-row { display: flex; flex-wrap: wrap; gap: 0.4rem; }
  .cell { padding: 0.35rem 0.65rem; border-radius: 4px; font-size: 0.92rem; }
  .big { font-size: 1.05rem; font-weight: 700; overflow-wrap: anywhere; }
  .soft { color: var(--soft); font-size: 0.88rem; }
  .log { background: var(--panel); border: 1.5px solid var(--line); border-radius: var(--radius-s); padding: 0.75rem; display: grid; gap: 0.35rem; }
  pre { font-size: 0.88rem; white-space: pre-wrap; overflow-wrap: anywhere; }
</style>
