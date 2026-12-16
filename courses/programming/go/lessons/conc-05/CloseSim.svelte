<script lang="ts">
  // Interactive channel closing and ranging simulator: send, close, receive with ok.
  let queue = $state<number[]>([10, 20]);
  let closed = $state(false);
  let nextVal = $state(30);
  let lastRead = $state<string>('(none)');
  let say = $state('Channel holds 10 and 20 and is still open.');

  function send() {
    if (closed) {
      say = 'Panic! Send on closed channel is never allowed.';
      return;
    }
    if (queue.length >= 3) {
      say = 'Buffer is full (3/3). Receive or close first.';
      return;
    }
    queue = [...queue, nextVal];
    say = `Sent ${nextVal}. Channel has ${queue.length} queued items.`;
    nextVal += 10;
  }

  function closeCh() {
    if (closed) {
      say = 'Panic! Closing an already closed channel panics.';
      return;
    }
    closed = true;
    say = queue.length > 0
      ? `Closed ch. The ${queue.length} queued values can still be received before ok becomes false.`
      : 'Closed ch. Further receives return 0, false immediately without blocking.';
  }

  function receive() {
    if (queue.length > 0) {
      const [first, ...rest] = queue;
      queue = rest;
      lastRead = `${first}, true`;
      say = `v, ok := <-ch returned (${first}, true)${closed ? ' from the remaining buffer.' : '.'}`;
      return;
    }
    if (closed) {
      lastRead = '0, false';
      say = 'Channel is closed and empty: v, ok := <-ch returned (0, false) immediately. A for range loop stops here.';
      return;
    }
    lastRead = '(blocked)';
    say = 'Channel is open and empty: <-ch blocks until a value is sent or ch is closed.';
  }

  function reset() {
    queue = [10, 20];
    closed = false;
    nextVal = 30;
    lastRead = '(none)';
    say = 'Channel holds 10 and 20 and is still open.';
  }
</script>

<div class="board">
  <div class="row">
    <button type="button" class="mono" onclick={send}>ch &lt;- {nextVal}</button>
    <button type="button" class="mono" onclick={closeCh}>close(ch)</button>
    <button type="button" class="mono" onclick={receive}>v, ok := &lt;-ch</button>
    <button type="button" onclick={reset}>Reset</button>
  </div>

  <div class="facts row mono" aria-live="polite">
    <span>state: <strong>{closed ? 'closed' : 'open'}</strong></span>
    <span>last read: <strong>{lastRead}</strong></span>
  </div>

  <div class="slots" aria-label="Queued items">
    {#each [0, 1, 2] as i}
      <span class:paper={i < queue.length} class="slot mono">{i < queue.length ? queue[i] : ''}</span>
    {/each}
  </div>

  <p class="say" aria-live="polite">{say}</p>
</div>

<style>
  .facts { gap: 1.5rem; }
  .slots { display: flex; gap: 0.4rem; }
  .slot { width: 3rem; height: 2.6rem; display: grid; place-items: center; border: 1.5px dashed var(--line); border-radius: var(--radius-s); }
  .slot.paper { border-style: solid; border-color: var(--paper); }
</style>
