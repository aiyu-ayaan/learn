<script lang="ts">
  // Simulates Go 1.22 http.ServeMux routing + middleware wrapping.
  let method = $state<'GET' | 'POST'>('GET');
  let path = $state<'/items/42' | '/other'>('/items/42');
  let useMiddleware = $state(true);

  const result = $derived.by(() => {
    const xApp = useMiddleware ? 'X-App: demo' : '(no X-App header)';
    if (path !== '/items/42') {
      return {
        status: '404 Not Found',
        body: '404 page not found',
        header: xApp,
        say: 'No pattern in ServeMux matches /other, so the mux answers 404. Middleware still ran around the mux.',
      };
    }
    if (method === 'GET') {
      return {
        status: '200 OK',
        body: 'item=42',
        header: xApp,
        say: 'GET /items/{id} matches. r.PathValue("id") returns "42".',
      };
    }
    return {
      status: '405 Method Not Allowed',
      body: 'Method Not Allowed',
      header: `${xApp}, Allow: GET, HEAD`,
      say: 'The path /items/42 matched, but only GET (and HEAD) is registered, so ServeMux replies 405 with Allow: GET, HEAD.',
    };
  });
</script>

<div class="board">
  <div class="row" role="group" aria-label="Request controls">
    <button type="button" class="mono" aria-pressed={method === 'GET'} onclick={() => (method = 'GET')}>GET</button>
    <button type="button" class="mono" aria-pressed={method === 'POST'} onclick={() => (method = 'POST')}>POST</button>
    <button type="button" class="mono" aria-pressed={path === '/items/42'} onclick={() => (path = '/items/42')}>/items/42</button>
    <button type="button" class="mono" aria-pressed={path === '/other'} onclick={() => (path = '/other')}>/other</button>
    <button type="button" aria-pressed={useMiddleware} onclick={() => (useMiddleware = !useMiddleware)}>
      withHeader: {useMiddleware ? 'on' : 'off'}
    </button>
  </div>

  <div class="pipeline">
    <div class="node">
      <p class="label">1. Middleware</p>
      <p class="mono val">{useMiddleware ? 'withHeader sets X-App' : 'bypassed'}</p>
    </div>
    <div class="node">
      <p class="label">2. ServeMux</p>
      <p class="mono val">{method} {path}</p>
    </div>
    <div class="node">
      <p class="label">3. Response</p>
      <p class="mono val" class:paper={result.status.startsWith('200')}>{result.status}: {result.body}</p>
      <p class="mono meta">{result.header}</p>
    </div>
  </div>

  <p class="say" aria-live="polite">{result.say}</p>
</div>

<style>
  .pipeline {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(12rem, 1fr));
    gap: 0.75rem;
  }
  .label {
    color: var(--soft);
    font-size: 0.9rem;
    margin-bottom: 0.35rem;
  }
  .val {
    padding: 0.6rem 0.75rem;
    border: 1.5px solid var(--line);
    border-radius: var(--radius-s);
  }
  .meta {
    margin-top: 0.35rem;
    font-size: 0.85rem;
    color: var(--soft);
  }
</style>
