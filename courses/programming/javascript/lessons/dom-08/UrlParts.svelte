<script lang="ts">
  let tag = $state('js');
  let page = $state(2);
  let pushed = $state(false);

  const builtUrl = $derived.by(() => {
    const u = new URL('https://example.com/search');
    u.searchParams.set('q', 'dom tree');
    u.searchParams.set('page', String(page));
    if (pushed) u.searchParams.set('tag', tag);
    return u;
  });

  const say = $derived(
    pushed
      ? 'history.pushState() changed the address bar and pushed a state object without reloading the page.'
      : 'URL and URLSearchParams parse and encode query parameters safely—notice spaces become + or %20.'
  );
</script>

<div class="board">
  <div class="row">
    <button type="button" onclick={() => (page = page === 2 ? 3 : 2)}>
      Set page={page === 2 ? 3 : 2}
    </button>
    <button type="button" aria-pressed={pushed} onclick={() => (pushed = !pushed)}>
      {pushed ? 'Reset pushState' : 'Run pushState({ page: 2 }, "", ...)'}
    </button>
  </div>

  <div class="box mono">
    <p class="full">{builtUrl.href}</p>
    <div class="parts">
      <div><span class="lbl">origin</span><span>{builtUrl.origin}</span></div>
      <div><span class="lbl">pathname</span><span>{builtUrl.pathname}</span></div>
      <div><span class="lbl">searchParams.get('q')</span><span>{builtUrl.searchParams.get('q')}</span></div>
      <div><span class="lbl">searchParams.get('page')</span><span>{builtUrl.searchParams.get('page')}</span></div>
      <div><span class="lbl">history.state</span><span>{pushed ? '{"page":2}' : 'null'}</span></div>
    </div>
  </div>

  <p class="say" aria-live="polite">{say}</p>
</div>

<style>
  .box {
    border: 1.5px solid var(--line);
    border-radius: var(--radius-s);
    padding: 0.75rem 0.9rem;
    background: var(--panel);
    display: grid;
    gap: 0.75rem;
    font-size: 0.92rem;
  }
  .full {
    background: var(--paper);
    color: var(--paper-ink);
    padding: 0.45rem 0.65rem;
    border-radius: 5px;
    font-weight: 700;
    overflow-wrap: anywhere;
  }
  .parts {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(11rem, 1fr));
    gap: 0.5rem;
  }
  .parts > div {
    border-top: 1px solid var(--line);
    padding-top: 0.35rem;
    display: grid;
    gap: 0.15rem;
  }
  .lbl {
    font-size: 0.78rem;
    color: var(--soft);
    font-family: var(--text);
  }
</style>
