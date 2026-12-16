<script lang="ts">
  interface Step {
    name: string;
    route: string;
    thread: string;
    status: string;
    body: string;
    say: string;
  }

  const steps: Step[] = [
    {
      name: 'GET /hello',
      route: 'Matched: /hello',
      thread: 'Virtual thread #1',
      status: '200 OK',
      body: 'hello',
      say: 'The server matches /hello, runs your handler on a virtual thread, and writes headers before the body.',
    },
    {
      name: 'GET /missing',
      route: 'No context matched',
      thread: 'Virtual thread #2',
      status: '404 Not Found',
      body: '<h1>404 Not Found</h1>No context found for request',
      say: 'When no registered context matches the path, HttpServer answers with 404 on its own.',
    },
    {
      name: 'Two at once',
      route: 'Matched: /hello (x2)',
      thread: 'Virtual thread #3 + #4',
      status: '200 OK (both)',
      body: 'Each request gets its own thread',
      say: 'With Executors.newVirtualThreadPerTaskExecutor(), one slow request does not block the next.',
    },
    {
      name: 'Headers too late',
      route: 'Matched: /hello',
      thread: 'Virtual thread #5',
      status: '(connection closed)',
      body: 'IOException: HTTP/1.1 header parser received no bytes',
      say: 'Closing the response body before sendResponseHeaders() leaves the client with an empty connection.',
    },
  ];

  let at = $state(0);
  const current = $derived(steps[at]);
</script>

<div class="board">
  <div class="row" role="group" aria-label="Request case">
    {#each steps as s, i}
      <button type="button" class="mono" aria-pressed={at === i} onclick={() => (at = i)}>
        {s.name}
      </button>
    {/each}
  </div>

  <div class="diagram">
    <div class="box">
      <span class="lbl">1. Route table</span>
      <p class="mono">{current.route}</p>
    </div>
    <div class="arrow" aria-hidden="true">→</div>
    <div class="box">
      <span class="lbl">2. Executor</span>
      <p class="mono">{current.thread}</p>
    </div>
    <div class="arrow" aria-hidden="true">→</div>
    <div class="box paper-box">
      <span class="lbl paper-lbl">3. Response</span>
      <p class="mono">{current.status}</p>
      <p class="mono small">{current.body}</p>
    </div>
  </div>

  <p class="say" aria-live="polite">{current.say}</p>
</div>

<style>
  .diagram {
    display: grid;
    grid-template-columns: 1fr auto 1fr auto 1.2fr;
    gap: 0.6rem;
    align-items: center;
  }
  .box {
    border: 1.5px solid var(--line);
    border-radius: 6px;
    padding: 0.65rem 0.8rem;
  }
  .box p {
    margin: 0;
  }
  .lbl {
    display: block;
    font-size: 0.8rem;
    color: var(--soft);
    margin-bottom: 0.25rem;
  }
  .arrow {
    font-size: 1.2rem;
    color: var(--soft);
  }
  .paper-box {
    background: var(--paper);
    color: var(--paper-ink);
    border-color: transparent;
  }
  .paper-lbl {
    color: var(--paper-ink);
    opacity: 0.7;
  }
  .small {
    font-size: 0.85rem;
    margin-top: 0.25rem;
    overflow-wrap: anywhere;
  }
  @media (max-width: 640px) {
    .diagram {
      grid-template-columns: 1fr;
    }
    .arrow {
      transform: rotate(90deg);
      justify-self: center;
    }
  }
</style>
