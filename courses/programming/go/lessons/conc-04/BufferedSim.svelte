<script lang="ts">
  // Interactive buffered channel queue: choose capacity, send values, receive values, observe blocking.
  let capacity = $state(2);
  let queue = $state<number[]>([]);
  let nextVal = $state(1);
  let blocked = $state<'none' | 'send' | 'recv'>('none');
  let say = $state('Buffer has room for 2 items. Send succeeds without waiting for a receiver.');

  function setCap(c: number) {
    capacity = c;
    queue = [];
    nextVal = 1;
    blocked = 'none';
    say = `Created make(chan int, ${c}). It can hold ${c} ${c === 1 ? 'item' : 'items'} before a send blocks.`;
  }

  function send() {
    if (queue.length >= capacity) {
      blocked = 'send';
      say = `Buffer is full (${queue.length}/${capacity}). ch <- ${nextVal} blocks until someone receives.`;
      return;
    }
    queue = [...queue, nextVal];
    say = `ch <- ${nextVal} placed ${nextVal} into the buffer (len=${queue.length}, cap=${capacity}).`;
    nextVal += 1;
    blocked = 'none';
  }

  function receive() {
    if (queue.length === 0) {
      blocked = 'recv';
      say = 'Buffer is empty (len=0). <-ch blocks until someone sends.';
      return;
    }
    const [first, ...rest] = queue;
    queue = rest;
    blocked = 'none';
    say = `<-ch took ${first} from the front (len=${queue.length}, cap=${capacity}).`;
  }

  function reset() {
    setCap(capacity);
  }
</script>

<div class="board">
  <div class="row" role="group" aria-label="Channel capacity">
    {#each [1, 2, 3] as c}
      <button type="button" class="mono" aria-pressed={capacity === c} onclick={() => setCap(c)}>cap {c}</button>
    {/each}
  </div>

  <div class="row">
    <button type="button" class="mono" onclick={send}>ch &lt;- {nextVal}</button>
    <button type="button" class="mono" onclick={receive}>&lt;-ch</button>
    <button type="button" onclick={reset}>Reset</button>
  </div>

  <p class="mono facts" aria-live="polite">
    len(ch) = {queue.length}, cap(ch) = {capacity}
    {#if blocked === 'send'} · SEND BLOCKED{/if}
    {#if blocked === 'recv'} · RECEIVE BLOCKED{/if}
  </p>

  <div class="slots" aria-label="Channel buffer">
    {#each Array.from({ length: capacity }) as _, i}
      <span class:paper={i < queue.length} class="slot mono">
        {i < queue.length ? queue[i] : ''}
      </span>
    {/each}
  </div>

  <p class="say" aria-live="polite">{say}</p>
</div>

<style>
  .facts { font-weight: 700; }
  .slots { display: flex; flex-wrap: wrap; gap: 0.4rem; }
  .slot { width: 3rem; height: 2.6rem; display: grid; place-items: center; border: 1.5px dashed var(--line); border-radius: var(--radius-s); font-size: 1.05rem; }
  .slot.paper { border-style: solid; border-color: var(--paper); }
</style>
