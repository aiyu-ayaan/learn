<script lang="ts">
  // Interactive unbuffered channel handoff: sender blocks until receiver is ready (and vice versa).
  type State = 'idle' | 'sender-waiting' | 'receiver-waiting' | 'done';
  let state = $state<State>('idle');
  let value = $state<string | null>(null);
  let say = $state('Unbuffered channel (cap 0): neither side is at the channel yet.');

  function send() {
    if (state === 'idle') {
      state = 'sender-waiting';
      say = 'Sender ran ch <- "ping" and blocked. There is no receiver yet.';
    } else if (state === 'receiver-waiting') {
      state = 'done';
      value = '"ping"';
      say = 'Sender arrived! Both goroutines met at the channel, and "ping" moved directly to msg.';
    }
  }

  function receive() {
    if (state === 'idle') {
      state = 'receiver-waiting';
      say = 'Receiver ran msg := <-ch and blocked. There is no sender yet.';
    } else if (state === 'sender-waiting') {
      state = 'done';
      value = '"ping"';
      say = 'Receiver arrived! Both goroutines met at the channel, and "ping" moved directly to msg.';
    }
  }

  function reset() {
    state = 'idle';
    value = null;
    say = 'Unbuffered channel (cap 0): neither side is at the channel yet.';
  }
</script>

<div class="board">
  <div class="row">
    <button type="button" class="mono" disabled={state === 'sender-waiting' || state === 'done'} onclick={send}>Sender: ch &lt;- "ping"</button>
    <button type="button" class="mono" disabled={state === 'receiver-waiting' || state === 'done'} onclick={receive}>Receiver: &lt;-ch</button>
    <button type="button" onclick={reset}>Reset</button>
  </div>

  <div class="stage">
    <div class="end">
      <p class="name mono">goroutine 1 (sender)</p>
      <p class="mono status" aria-live="polite">
        {#if state === 'sender-waiting'}blocked on send{:else if state === 'done'}unblocked, sent "ping"{:else}ready{/if}
      </p>
    </div>

    <div class="pipe">
      <span class="name mono">ch (cap 0)</span>
      <span class="mono slot">no buffer</span>
    </div>

    <div class="end">
      <p class="name mono">main (receiver)</p>
      <p class="mono status" aria-live="polite">
        {#if state === 'receiver-waiting'}blocked on receive{:else if state === 'done'}msg = <span class="paper val">{value}</span>{:else}ready{/if}
      </p>
    </div>
  </div>

  <p class="say" aria-live="polite">{say}</p>
</div>

<style>
  .stage { display: grid; gap: 0.75rem; grid-template-columns: repeat(auto-fit, minmax(11rem, 1fr)); align-items: center; }
  .end, .pipe { border: 1.5px solid var(--line); border-radius: var(--radius-s); padding: 0.75rem 1rem; display: grid; gap: 0.35rem; }
  .pipe { border-style: dashed; text-align: center; }
  .name { color: var(--soft); font-size: 0.9rem; }
  .status { font-weight: 700; }
  .slot { color: var(--soft); }
  .val { padding: 0.1rem 0.4rem; border-radius: 4px; }
  button:disabled { opacity: 0.45; cursor: default; }
</style>
