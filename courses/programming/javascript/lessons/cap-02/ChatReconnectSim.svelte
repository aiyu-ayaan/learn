<script lang="ts">
  type ConnState = 'open' | 'closed' | 'reconnecting';

  let conn = $state<ConnState>('open');
  let attempt = $state(0);
  let outbox = $state<string[]>([]);
  let delivered = $state<string[]>(['welcome']);
  let msgCount = $state(1);
  let say = $state('Socket is open. Messages send right away.');

  const delayMs = $derived(Math.min(8000, 500 * 2 ** attempt));

  function sendMessage() {
    const text = `msg #${msgCount++}`;
    if (conn === 'open') {
      delivered = [...delivered, text];
      say = `Sent "${text}" immediately over the open socket.`;
    } else {
      outbox = [...outbox, text];
      say = `Socket is ${conn}: queued "${text}" in outbox (${outbox.length} waiting).`;
    }
  }

  function dropConnection() {
    conn = 'closed';
    say = `Connection dropped. Next retry #${attempt + 1} waits ${delayMs} ms (exponential backoff).`;
  }

  function retryConnect() {
    if (conn === 'open') return;
    conn = 'reconnecting';
    attempt += 1;
    say = `Attempting reconnect #${attempt} (backoff was ${Math.min(8000, 500 * 2 ** (attempt - 1))} ms).`;
  }

  function succeedOpen() {
    conn = 'open';
    const flushed = outbox.length;
    if (flushed > 0) {
      delivered = [...delivered, ...outbox];
      outbox = [];
    }
    attempt = 0;
    say = flushed
      ? `Reconnected! Reset attempt to 0 and flushed ${flushed} queued message(s).`
      : 'Reconnected! Reset attempt counter to 0.';
  }
</script>

<div class="board">
  <div class="row">
    <button type="button" onclick={sendMessage}>Send message</button>
    <button type="button" onclick={dropConnection} disabled={conn === 'closed'}>Drop connection</button>
    <button type="button" onclick={retryConnect} disabled={conn === 'open'}>Schedule retry</button>
    <button type="button" onclick={succeedOpen} disabled={conn === 'open'}>Finish handshake</button>
  </div>

  <div class="grid" role="region" aria-label="WebSocket reconnect simulator">
    <div class="card mono">
      <span class="label">State</span>
      <strong>{conn}</strong>
      <span class="soft">retry attempt: {attempt} (next wait: {delayMs} ms)</span>
    </div>

    <div class="card mono">
      <span class="label">Outbox (queued while offline)</span>
      <span>{outbox.length ? outbox.join(', ') : '(empty)'}</span>
    </div>

    <div class="paper card mono">
      <span class="label-dark">Delivered on server</span>
      <span>{delivered.join(', ')}</span>
    </div>
  </div>

  <p class="say" aria-live="polite">{say}</p>
</div>

<style>
  .grid {
    display: grid;
    gap: 0.55rem;
  }
  .card {
    display: grid;
    gap: 0.25rem;
    padding: 0.55rem 0.75rem;
    border-radius: var(--radius-s);
    border: 1.5px solid var(--line);
    background: var(--panel);
    font-size: 0.9rem;
    overflow-wrap: anywhere;
  }
  .paper.card {
    background: var(--paper);
    color: var(--paper-ink);
    border-color: var(--paper);
  }
  .label {
    color: var(--soft);
    font-size: 0.78rem;
  }
  .label-dark {
    font-size: 0.78rem;
    opacity: 0.75;
  }
  .soft {
    color: var(--soft);
    font-size: 0.85rem;
  }
</style>
