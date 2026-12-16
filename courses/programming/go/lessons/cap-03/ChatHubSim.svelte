<script lang="ts">
  // Interactive simulator for TCP chat hub: connect, broadcast, graceful shutdown.
  let clients = $state<string[]>(['Client A', 'Client B']);
  let shutDown = $state(false);
  let lastLog = $state('Hub listening. Client A and Client B are connected.');
  let nextId = $state(3);

  function addClient() {
    if (shutDown) return;
    const name = `Client ${String.fromCharCode(64 + nextId)}`;
    nextId += 1;
    clients = [...clients, name];
    lastLog = `${name} connected; Hub registered a buffered out channel (cap 16).`;
  }

  function sendFrom(sender: string) {
    if (shutDown) return;
    const others = clients.filter((c) => c !== sender);
    if (others.length === 0) {
      lastLog = `${sender} sent "hello", but no other clients are connected.`;
    } else {
      lastLog = `${sender} sent "hello" -> Hub pushed to ${others.join(', ')} via non-blocking select.`;
    }
  }

  function shutdown() {
    shutDown = true;
    clients = [];
    lastLog = 'ctx cancelled -> listener closed, active connections closed, writer channels drained, wg.Wait() returned.';
  }

  function reset() {
    clients = ['Client A', 'Client B'];
    shutDown = false;
    nextId = 3;
    lastLog = 'Hub listening. Client A and Client B are connected.';
  }
</script>

<div class="board">
  <div class="row" role="group" aria-label="Chat hub actions">
    <button type="button" disabled={shutDown || clients.length >= 4} onclick={addClient}>Connect client</button>
    {#each clients as c}
      <button type="button" class="mono" disabled={shutDown} onclick={() => sendFrom(c)}>
        {c}: send "hello"
      </button>
    {/each}
    <button type="button" disabled={shutDown} onclick={shutdown}>Cancel ctx (shutdown)</button>
    <button type="button" onclick={reset}>Reset</button>
  </div>

  <div class="clients">
    {#if shutDown}
      <p class="mono status">Hub stopped cleanly (0 active goroutines).</p>
    {:else}
      {#each clients as c}
        <div class="paper mono chip">{c} (out chan)</div>
      {/each}
    {/if}
  </div>

  <p class="say" aria-live="polite">{lastLog}</p>
</div>

<style>
  .clients { display: flex; flex-wrap: wrap; gap: 0.5rem; min-height: 2.5rem; align-items: center; }
  .chip { padding: 0.35rem 0.7rem; border-radius: 6px; font-size: 0.9rem; }
  .status { color: var(--good); font-size: 0.95rem; }
  button:disabled { opacity: 0.45; cursor: default; }
</style>
