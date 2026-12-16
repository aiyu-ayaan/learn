<script lang="ts">
  // Claude Code 2.1.349 docs: settings page, "Compare the scope of each settings file".
  const files = [
    { id: 'user', name: '~/.claude/settings.json' },
    { id: 'shared', name: '.claude/settings.json' },
    { id: 'local', name: '.claude/settings.local.json' },
    { id: 'managed', name: 'managed settings' },
  ] as const;
  const places = ['your website/', 'your api/', 'your acme-app/', "teammate's acme-app/", 'a cloud session on acme-app'];
  let pick = $state<(typeof files)[number]['id']>('shared');
  let committed = $state(false);
  let server = $state(false);

  const reach = $derived.by(() => {
    if (pick === 'user') return [1, 1, 1, 0, 0];
    if (pick === 'local') return [0, 0, 1, 0, 0];
    if (pick === 'shared') return [0, 0, 1, committed ? 1 : 0, committed ? 1 : 0];
    return [1, 1, 1, 1, server ? 1 : 0];
  });
</script>
<div class="board">
  <p class="say">Choose the file where you save a setting:</p>
  <div class="row" role="group" aria-label="Settings file">
    {#each files as f}<button type="button" aria-pressed={pick === f.id} onclick={() => (pick = f.id)}><code>{f.name}</code></button>{/each}
  </div>
  {#if pick === 'shared'}
    <div class="row"><button type="button" aria-pressed={committed} onclick={() => (committed = !committed)}>Committed to git</button></div>
  {/if}
  {#if pick === 'managed'}
    <div class="row"><button type="button" aria-pressed={server} onclick={() => (server = !server)}>Delivered as server-managed settings</button></div>
  {/if}
  <ul class="places" aria-live="polite">
    {#each places as p, i}
      <li class="paper" class:on={reach[i] === 1}><code>{p}</code> <span>{reach[i] ? 'setting applies' : 'no effect'}</span></li>
    {/each}
  </ul>
</div>
<style>
  .places { list-style: none; margin: 0.6rem 0 0; padding: 0; display: grid; gap: 0.4rem; }
  .places li { padding: 0.45rem 0.7rem; opacity: 0.5; display: flex; flex-wrap: wrap; gap: 0.2rem 0.8rem; justify-content: space-between; }
  .places li.on { opacity: 1; border-left: 4px solid var(--focus); }
</style>
