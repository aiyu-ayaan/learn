<script lang="ts">
  const stores = [
    {
      name: 'localStorage',
      api: 'Sync (blocks main thread)',
      types: 'Strings only (use JSON.stringify / JSON.parse)',
      server: 'Browser only (never sent automatically)',
      use: 'Small preferences, draft text, UI state',
      say: 'localStorage is simple and persists across reloads, but it only stores strings.',
    },
    {
      name: 'Cookies',
      api: 'document.cookie (or Set-Cookie header)',
      types: 'Short strings (~4 KB per cookie)',
      server: 'Sent to the server on matching HTTP requests',
      use: 'Session IDs and server-readable preferences (prefer HttpOnly)',
      say: 'Cookies travel with HTTP requests, so keep them tiny and mark auth cookies HttpOnly on the server.',
    },
    {
      name: 'IndexedDB',
      api: 'Async (event / Promise wrapper)',
      types: 'Objects, arrays, Blobs, large data',
      server: 'Browser only (never sent automatically)',
      use: 'Offline caches, large note lists, binary files',
      say: 'IndexedDB stores structured objects asynchronously and handles much larger data without blocking.',
    },
  ];

  let at = $state(0);
  const cur = $derived(stores[at]);
</script>

<div class="board">
  <div class="row">
    {#each stores as s, i}
      <button type="button" class="mono" aria-pressed={at === i} onclick={() => (at = i)}>
        {s.name}
      </button>
    {/each}
  </div>

  <div class="box">
    <div class="kv"><span class="k">API</span><span class="v mono">{cur.api}</span></div>
    <div class="kv"><span class="k">Values</span><span class="v">{cur.types}</span></div>
    <div class="kv"><span class="k">Sent to server?</span><span class="v">{cur.server}</span></div>
    <div class="kv"><span class="k">Best for</span><span class="v">{cur.use}</span></div>
  </div>

  <p class="say" aria-live="polite">{cur.say}</p>
</div>

<style>
  .box {
    border: 1.5px solid var(--line);
    border-radius: var(--radius-s);
    padding: 0.75rem 0.9rem;
    background: var(--panel);
    display: grid;
    gap: 0.55rem;
  }
  .kv {
    display: grid;
    grid-template-columns: 9rem minmax(0, 1fr);
    gap: 0.5rem;
    align-items: baseline;
  }
  .k {
    color: var(--soft);
    font-size: 0.88rem;
  }
  .v {
    overflow-wrap: anywhere;
  }
  @media (max-width: 30rem) {
    .kv {
      grid-template-columns: 1fr;
      gap: 0.15rem;
    }
  }
</style>
