<script lang="ts">
  const modes = [
    {
      name: 'Sync: send()',
      client: 'HttpClient (connectTimeout 2s)',
      req: 'GET /hello (timeout 2s)',
      res: '200 hello from server',
      thread: 'Caller thread waits until the response arrives.',
      say: 'send() blocks the current thread and returns HttpResponse<String> directly.',
    },
    {
      name: 'Async: sendAsync()',
      client: 'HttpClient (connectTimeout 2s)',
      req: 'GET /hello (timeout 2s)',
      res: 'CompletableFuture (isDone: false → join() → 200)',
      thread: 'Caller thread continues immediately; join() waits later.',
      say: 'sendAsync() returns a CompletableFuture at once so you can start multiple requests before calling join().',
    },
    {
      name: 'Timeout: 50 ms',
      client: 'HttpClient (connectTimeout 2s)',
      req: 'GET /slow (timeout 50ms, server takes 200ms)',
      res: 'HttpTimeoutException: request timed out',
      thread: 'Request is cancelled after 50 ms.',
      say: 'connectTimeout limits opening the TCP connection; request timeout limits waiting for the whole response.',
    },
  ] as const;

  let m = $state(0);
  const current = $derived(modes[m]);
</script>

<div class="board">
  <div class="row" role="group" aria-label="HTTP mode">
    {#each modes as item, i}
      <button type="button" aria-pressed={m === i} onclick={() => (m = i)}>
        {item.name}
      </button>
    {/each}
  </div>

  <div class="flow" aria-live="polite">
    <div class="box">
      <div class="label">1. Client</div>
      <div class="mono val">{current.client}</div>
    </div>
    <div class="arrow" aria-hidden="true">→</div>
    <div class="box">
      <div class="label">2. Request</div>
      <div class="mono val">{current.req}</div>
    </div>
    <div class="arrow" aria-hidden="true">→</div>
    <div class="box paper-box" class:err={m === 2}>
      <div class="label">3. Result</div>
      <div class="mono val">{current.res}</div>
    </div>
  </div>

  <div class="thread" aria-live="polite">{current.thread}</div>
  <p class="say" aria-live="polite">{current.say}</p>
</div>

<style>
  .flow {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem;
  }
  .box {
    padding: 0.5rem 0.7rem;
    border-radius: 6px;
    background: var(--panel);
    min-width: 10rem;
    flex: 1 1 10rem;
  }
  .paper-box {
    background: #fff;
    color: #17181b;
  }
  .paper-box .label {
    color: #4b505c;
  }
  .paper-box.err {
    outline: 2px solid #e06c75;
  }
  .label {
    font-size: 0.76rem;
    color: var(--soft);
    margin-bottom: 0.2rem;
  }
  .val {
    font-size: 0.84rem;
    word-break: break-word;
  }
  .arrow {
    color: var(--soft);
    font-size: 1.1rem;
  }
  .thread {
    font-size: 0.86rem;
    color: var(--soft);
  }
</style>
