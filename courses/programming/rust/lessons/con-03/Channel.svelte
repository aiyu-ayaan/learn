<script lang="ts">
  // Results from real runs with rustc 1.100.1 (edition 2024):
  // mpsc::sync_channel(2), mpsc::channel(), try_send, recv, try_recv, and dropping tx/rx.
  type Mode = 'bounded' | 'unbounded';
  const items = ['"a"', '"b"', '"c"', '"d"', '"e"'];

  let mode = $state<Mode>('bounded');
  let queue = $state<string[]>([]);
  let nextIndex = $state(0);
  let senders = $state(1);
  let rxOpen = $state(true);
  let lastCall = $state('let (tx, rx) = mpsc::sync_channel(2);');
  let lastResult = $state('buffer: 0 / 2');
  let say = $state('A bounded channel holds at most 2 messages. Send messages, receive them, clone a sender, or drop either end.');

  function switchMode(next: Mode) {
    mode = next;
    reset();
  }

  function reset() {
    queue = [];
    nextIndex = 0;
    senders = 1;
    rxOpen = true;
    lastCall = mode === 'bounded'
      ? 'let (tx, rx) = mpsc::sync_channel(2);'
      : 'let (tx, rx) = mpsc::channel();';
    lastResult = mode === 'bounded' ? 'buffer: 0 / 2' : 'buffer: 0 (unbounded)';
    say = mode === 'bounded'
      ? 'Bounded channel with capacity 2. Once two items wait in the buffer, a third send cannot enter until the receiver takes one.'
      : 'Unbounded channel. Every send succeeds while the receiver is alive, and the queue grows in memory.';
  }

  function trySend() {
    const val = items[nextIndex % items.length];
    lastCall = mode === 'bounded' ? `tx.try_send(${val})` : `tx.send(${val})`;
    if (senders === 0) {
      lastResult = 'no sender left';
      say = 'All senders were dropped, so nothing can send into this channel anymore.';
      return;
    }
    if (!rxOpen) {
      lastResult = mode === 'bounded' ? 'Err(TrySendError::Disconnected(..))' : 'Err(SendError { .. })';
      say = 'The receiver was already dropped, so the message could never be read. send returns an error with your value inside.';
      return;
    }
    if (mode === 'bounded' && queue.length >= 2) {
      lastResult = 'Err(TrySendError::Full(..))';
      say = 'The 2-slot buffer is full. try_send returns Err(TrySendError::Full(..)); blocking send() would pause the sender until recv() frees a slot.';
      return;
    }
    queue = [...queue, val];
    nextIndex += 1;
    lastResult = 'Ok(())';
    say = `Ownership of ${val} moved into the channel queue (${queue.length} waiting). The sender can no longer use it.`;
  }

  function recv() {
    lastCall = 'rx.try_recv()';
    if (!rxOpen) {
      lastResult = 'receiver already dropped';
      say = 'The receiver is gone. Reset to start a fresh channel.';
      return;
    }
    if (queue.length > 0) {
      const [first, ...rest] = queue;
      queue = rest;
      lastResult = `Ok(${first})`;
      say = `Receiver took ${first} from the front of the queue (FIFO order). ${queue.length} left waiting.`;
      return;
    }
    if (senders === 0) {
      lastResult = 'Err(Disconnected)';
      say = 'The queue is empty and every sender has been dropped, so try_recv() returns Err(Disconnected) (and blocking recv() returns Err(RecvError), ending a for loop over rx).';
      return;
    }
    lastResult = 'Err(Empty)';
    say = 'Nothing is in the queue yet, and at least one sender is still alive. rx.recv() would block here until a message arrives or all senders drop.';
  }

  function cloneSender() {
    if (senders === 0) {
      lastCall = 'tx.clone()';
      lastResult = 'no sender left';
      say = 'You need at least one live sender to clone another producer.';
      return;
    }
    senders += 1;
    lastCall = 'let tx2 = tx.clone();';
    lastResult = `${senders} live senders`;
    say = `Now ${senders} producers can send into the same receiver. The channel closes only when all ${senders} senders are dropped.`;
  }

  function dropSender() {
    if (senders === 0) {
      lastCall = 'drop(tx)';
      lastResult = '0 live senders';
      say = 'All senders are already dropped.';
      return;
    }
    senders -= 1;
    lastCall = 'drop(tx);';
    lastResult = `${senders} live sender${senders === 1 ? '' : 's'}`;
    say = senders === 0
      ? 'The last sender dropped. Buffered items can still be received, and after that rx.recv() returns Err(RecvError).'
      : `One sender dropped, but ${senders} still remain open, so a for loop on rx would keep waiting.`;
  }

  function dropReceiver() {
    if (!rxOpen) return;
    rxOpen = false;
    lastCall = 'drop(rx);';
    lastResult = 'receiver dropped';
    say = 'The receiver is gone. Any later send returns Err because nobody can read the message.';
  }
</script>

<div class="board">
  <p>Choose a channel kind, then drive the sender and receiver.</p>
  <div class="row" role="group" aria-label="Channel kind">
    <button type="button" class="mono" aria-pressed={mode === 'bounded'} onclick={() => switchMode('bounded')}>sync_channel(2)</button>
    <button type="button" class="mono" aria-pressed={mode === 'unbounded'} onclick={() => switchMode('unbounded')}>channel() unbounded</button>
  </div>

  <div class="lane" aria-live="polite">
    <div class="end">
      <span class="label">Senders</span>
      <span class="mono val">{senders > 0 ? `${senders} open` : 'all dropped'}</span>
    </div>
    <div class="buf">
      <span class="label">Queue {mode === 'bounded' ? `(${queue.length}/2)` : `(${queue.length})`}</span>
      <div class="slots">
        {#if mode === 'bounded'}
          {#each [0, 1] as slot}
            <span class="slot mono" class:filled={queue[slot] !== undefined}>{queue[slot] ?? 'empty'}</span>
          {/each}
        {:else if queue.length === 0}
          <span class="slot mono">empty</span>
        {:else}
          {#each queue as item}
            <span class="slot mono filled">{item}</span>
          {/each}
        {/if}
      </div>
    </div>
    <div class="end">
      <span class="label">Receiver</span>
      <span class="mono val">{rxOpen ? '1 open' : 'dropped'}</span>
    </div>
  </div>

  <div class="row" role="group" aria-label="Channel actions">
    <button type="button" class="mono" onclick={trySend}>{mode === 'bounded' ? 'try_send' : 'send'}</button>
    <button type="button" class="mono" onclick={recv}>recv</button>
    <button type="button" class="mono" onclick={cloneSender}>tx.clone()</button>
    <button type="button" class="mono" onclick={dropSender}>drop(tx)</button>
    <button type="button" class="mono" onclick={dropReceiver} disabled={!rxOpen}>drop(rx)</button>
    <button type="button" onclick={reset}>Reset</button>
  </div>

  <div class="out" aria-live="polite">
    <span class="mono call">{lastCall}</span>
    <span class="mono res">{lastResult}</span>
  </div>
  <p class="say" aria-live="polite">{say}</p>
</div>

<style>
  .lane {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 2fr) minmax(0, 1fr);
    gap: 0.6rem;
    align-items: stretch;
  }
  .end, .buf {
    background: var(--panel);
    border: 1px solid var(--line);
    border-radius: var(--radius-s);
    padding: 0.65rem;
    display: grid;
    gap: 0.35rem;
    align-content: start;
  }
  .label { color: var(--soft); font-size: 0.85rem; }
  .val { font-weight: 700; }
  .slots { display: flex; flex-wrap: wrap; gap: 0.4rem; }
  .slot {
    padding: 0.25rem 0.55rem;
    border-radius: 5px;
    border: 1.5px dashed var(--line);
    color: var(--off);
    font-size: 0.9rem;
  }
  .slot.filled {
    border-style: solid;
    border-color: var(--good);
    background: var(--raised);
    color: var(--ink);
    font-weight: 700;
  }
  .out {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem 1rem;
    padding: 0.6rem 0.75rem;
    border-radius: var(--radius-s);
    background: var(--panel);
    border: 1px solid var(--line);
  }
  .call { color: var(--soft); }
  .res { color: var(--good); font-weight: 700; }
  button:disabled { opacity: 0.45; cursor: not-allowed; }
  @media (max-width: 38rem) {
    .lane { grid-template-columns: minmax(0, 1fr); }
  }
</style>
