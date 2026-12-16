<script lang="ts">
  const targets = [
    {
      url: 'https://example.com/other',
      scheme: 'https',
      host: 'example.com',
      port: '443 (default)',
      same: true,
      cors: 'Not needed',
      say: 'Same scheme (https), host (example.com), and port (443). fetch() can read the response directly.',
    },
    {
      url: 'http://example.com/app',
      scheme: 'http',
      host: 'example.com',
      port: '80 (default)',
      same: false,
      cors: 'Required (different scheme)',
      say: 'Different scheme (http vs https) means a different origin. The browser blocks reading fetch() unless the server sends CORS headers.',
    },
    {
      url: 'https://api.example.com/app',
      scheme: 'https',
      host: 'api.example.com',
      port: '443 (default)',
      same: false,
      cors: 'Required (different host)',
      say: 'Even a subdomain like api.example.com is a different origin. The server must opt in with Access-Control-Allow-Origin.',
    },
  ];

  let at = $state(0);
  const cur = $derived(targets[at]);
</script>

<div class="board">
  <div class="base mono">
    <span class="lbl">Page origin</span>
    <strong>https://example.com/app</strong>
  </div>

  <div class="row">
    {#each targets as t, i}
      <button type="button" class="mono" aria-pressed={at === i} onclick={() => (at = i)}>
        {t.url}
      </button>
    {/each}
  </div>

  <div class="box mono">
    <div class="kv"><span class="lbl">Scheme</span><span>{cur.scheme}</span></div>
    <div class="kv"><span class="lbl">Host</span><span>{cur.host}</span></div>
    <div class="kv"><span class="lbl">Port</span><span>{cur.port}</span></div>
    <div class="kv">
      <span class="lbl">Same origin?</span>
      <strong class:same={cur.same}>{cur.same ? 'Yes (same origin)' : 'No (cross-origin)'}</strong>
    </div>
    <div class="kv"><span class="lbl">CORS</span><span>{cur.cors}</span></div>
  </div>

  <p class="say" aria-live="polite">{cur.say}</p>
</div>

<style>
  .base, .box {
    border: 1.5px solid var(--line);
    border-radius: var(--radius-s);
    padding: 0.75rem 0.9rem;
    background: var(--panel);
    font-size: 0.92rem;
  }
  .base {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 0.5rem;
  }
  .box {
    display: grid;
    gap: 0.45rem;
  }
  .kv {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 0.5rem;
    border-top: 1px solid var(--line);
    padding-top: 0.35rem;
  }
  .kv:first-child { border-top: 0; padding-top: 0; }
  .lbl { color: var(--soft); font-family: var(--text); font-size: 0.85rem; }
  .same { color: var(--good); }
</style>
