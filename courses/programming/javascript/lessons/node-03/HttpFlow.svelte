<script lang="ts">
  interface RouteCase {
    id: string;
    label: string;
    method: string;
    rawUrl: string;
    pathname: string;
    status: number;
    contentType: string;
    body: string;
    say: string;
  }

  const routes: RouteCase[] = [
    {
      id: 'health',
      label: 'GET /health',
      method: 'GET',
      rawUrl: '/health',
      pathname: '/health',
      status: 200,
      contentType: 'application/json',
      body: '{"ok":true}',
      say: 'Matched method GET and pathname /health. Sends status 200 and JSON.',
    },
    {
      id: 'hello',
      label: 'GET /hello?name=Ada',
      method: 'GET',
      rawUrl: '/hello?name=Ada',
      pathname: '/hello',
      status: 200,
      contentType: 'text/plain; charset=utf-8',
      body: 'Hello, Ada',
      say: 'new URL(req.url, "http://localhost") splits /hello from ?name=Ada.',
    },
    {
      id: 'missing',
      label: 'GET /missing',
      method: 'GET',
      rawUrl: '/missing',
      pathname: '/missing',
      status: 404,
      contentType: 'text/plain; charset=utf-8',
      body: 'Not found',
      say: 'No route matched. Always end the response with 404 so the client does not hang.',
    },
    {
      id: 'error',
      label: 'Uncaught throw',
      method: 'GET',
      rawUrl: '/boom',
      pathname: '/boom',
      status: 500,
      contentType: 'text/plain; charset=utf-8',
      body: 'Internal error (only if caught!)',
      say: 'Without try/catch around the handler, a synchronous throw crashes the whole Node process.',
    },
  ];

  let at = $state(0);
  const now = $derived(routes[at]);
</script>

<div class="board">
  <div class="row">
    {#each routes as r, i}
      <button type="button" class="mono" aria-pressed={at === i} onclick={() => (at = i)}>
        {r.label}
      </button>
    {/each}
  </div>

  <div class="flow" role="region" aria-label="HTTP request and response diagram">
    <div class="box mono">
      <span class="tag">Incoming req</span>
      <span>{now.method} {now.rawUrl}</span>
      <span class="soft">pathname: {now.pathname}</span>
    </div>

    <div class="paper mono res-box">
      <span class="tag-dark">Outgoing res</span>
      <span>HTTP {now.status}</span>
      <span>{now.contentType}</span>
      <span>{now.body}</span>
    </div>
  </div>

  <p class="say" aria-live="polite">{now.say}</p>
</div>

<style>
  .flow {
    display: grid;
    gap: 0.55rem;
  }
  .box,
  .res-box {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.6rem;
    padding: 0.55rem 0.75rem;
    border-radius: var(--radius-s);
    font-size: 0.9rem;
    overflow-wrap: anywhere;
  }
  .box {
    border: 1.5px solid var(--line);
    background: var(--panel);
  }
  .soft {
    color: var(--soft);
  }
  .tag,
  .tag-dark {
    font-size: 0.75rem;
    padding: 0.1rem 0.4rem;
    border-radius: 4px;
    border: 1px solid currentColor;
    opacity: 0.85;
  }
</style>
