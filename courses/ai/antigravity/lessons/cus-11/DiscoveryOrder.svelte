<script lang="ts">
  type Mode = 'priority' | 'walk' | 'depth';

  const modes: { id: Mode; label: string; say: string }[] = [
    {
      id: 'priority',
      label: 'Priority order',
      say: 'When two skills or custom agents share a name, the higher tier wins. Rules never replace each other: every discovered rule loads.',
    },
    {
      id: 'walk',
      label: 'Directory walk',
      say: 'Starting in services/api/, Antigravity walks up to the .git root and stops. It never searches sibling folders or subfolders below your workspace.',
    },
    {
      id: 'depth',
      label: 'Scan depth & manifests',
      say: 'Standard folders scan one level deep. Nested files like rules/security/api-keys.md are skipped unless named in rules.json or skills.json.',
    },
  ];

  let active = $state<Mode>('priority');

  const tiers = [
    { rank: '1', path: 'people/{user}/.agents/', note: 'Personal folder in shared repo (.gemini/config.json)' },
    { rank: '2', path: '<repo>/.agents/ & manifests', note: 'Workspace folder up to .git or .jj root' },
    { rank: '3', path: '~/.gemini/config/', note: 'Personal global config (App & CLI)' },
    { rank: '4', path: '~/.agents/skills/', note: 'Cross-tool skills folder (skills only)' },
    { rank: '5', path: 'Built-in skills & agents', note: 'Bundled with Antigravity' },
  ];
</script>

<div class="board">
  <div class="row" role="group" aria-label="Discovery view">
    {#each modes as m}
      <button type="button" aria-pressed={active === m.id} onclick={() => (active = m.id)}>
        {m.label}
      </button>
    {/each}
  </div>

  {#if active === 'priority'}
    <div class="stack" aria-label="Skill and custom agent priority from highest to lowest">
      {#each tiers as t, i}
        <div class="tier" class:top={i === 0}>
          <span class="badge">{t.rank}</span>
          <div class="tier-body">
            <code>{t.path}</code>
            <span class="note">{t.note}</span>
          </div>
        </div>
      {/each}
      <div class="cli-note">
        <strong>CLI override:</strong> <code>~/.gemini/antigravity-cli/skills/</code> and <code>~/.gemini/skills/</code> outrank all tiers above in <code>agy</code> (ignored by the App).
      </div>
    </div>
  {:else if active === 'walk'}
    <div class="tree" aria-label="Parent directory walk from services/api to repo root">
      <div class="node loaded">
        <span class="tag ok">Loaded</span>
        <code>bookmarks-api/</code> <span class="note">(.git root — walk stops here)</span>
        <div class="sub"><code>AGENTS.md</code>, <code>.agents/</code></div>
      </div>
      <div class="node loaded indent-1">
        <span class="tag ok">Loaded</span>
        <code>services/api/</code> <span class="note">(your workspace folder)</span>
        <div class="sub"><code>AGENTS.md</code>, <code>.agents/</code></div>
      </div>
      <div class="node skipped indent-2">
        <span class="tag no">Not scanned</span>
        <code>services/api/handlers/</code> <span class="note">(below workspace folder)</span>
      </div>
      <div class="node skipped indent-1">
        <span class="tag no">Not scanned</span>
        <code>services/billing/</code> <span class="note">(sibling folder)</span>
      </div>
    </div>
  {:else}
    <div class="tree" aria-label="One-level scan depth inside .agents">
      <div class="node loaded">
        <span class="tag ok">Scanned</span>
        <code>.agents/rules/api-conventions.md</code> <span class="note">(1 level deep)</span>
      </div>
      <div class="node skipped">
        <span class="tag no">Skipped</span>
        <code>.agents/rules/security/api-keys.md</code> <span class="note">(2 levels deep)</span>
      </div>
      <div class="node manifest">
        <span class="tag fix">Loaded via manifest</span>
        <code>.agents/rules.json</code>
        <div class="sub"><code>"include_only": ["security/api-keys.md"]</code></div>
      </div>
    </div>
  {/if}

  <p class="say" aria-live="polite">{modes.find((m) => m.id === active)?.say}</p>
</div>

<style>
  .board {
    min-width: 0;
    max-width: 100%;
    overflow-x: hidden;
  }
  .row {
    min-width: 0;
    max-width: 100%;
  }
  .row button {
    max-width: 100%;
    white-space: normal;
    text-align: center;
    overflow-wrap: anywhere;
  }
  .stack, .tree {
    display: grid;
    gap: 0.5rem;
    min-width: 0;
    max-width: 100%;
  }
  .tier, .node {
    background: var(--panel);
    border: 1.5px solid var(--line);
    border-radius: var(--radius-s);
    padding: 0.65rem 0.85rem;
    display: flex;
    gap: 0.75rem;
    align-items: baseline;
    flex-wrap: wrap;
    min-width: 0;
    max-width: 100%;
  }
  .tier.top {
    background: var(--raised);
    border-color: var(--ink);
  }
  .badge {
    display: inline-grid;
    place-items: center;
    width: 1.5rem;
    height: 1.5rem;
    border-radius: 999px;
    background: var(--raised);
    border: 1px solid var(--line);
    color: var(--ink);
    font-size: 0.8rem;
    font-weight: 700;
    flex-shrink: 0;
  }
  .tier.top .badge {
    background: var(--ink);
    color: var(--page);
    border-color: var(--ink);
  }
  .tier-body {
    display: grid;
    gap: 0.15rem;
    min-width: 0;
    max-width: 100%;
    flex: 1 1 12rem;
  }
  .note {
    font-size: 0.86rem;
    color: var(--soft);
    overflow-wrap: anywhere;
  }
  .cli-note {
    background: var(--panel);
    border: 1.5px dashed var(--line);
    border-radius: var(--radius-s);
    padding: 0.65rem 0.85rem;
    font-size: 0.88rem;
    color: var(--soft);
    min-width: 0;
    max-width: 100%;
    overflow-wrap: anywhere;
  }
  .cli-note strong {
    color: var(--ink);
  }
  .node {
    display: grid;
    gap: 0.25rem;
  }
  .node.loaded {
    border-color: var(--good);
  }
  .node.skipped {
    opacity: 0.78;
    border-style: dashed;
  }
  .node.manifest {
    background: var(--raised);
    border-color: var(--ink);
  }
  .sub {
    font-size: 0.85rem;
    color: var(--soft);
    min-width: 0;
    overflow-wrap: anywhere;
  }
  .tag {
    display: inline-block;
    width: fit-content;
    font-size: 0.75rem;
    font-weight: 700;
    padding: 0.1rem 0.45rem;
    border-radius: 4px;
    background: var(--code-bg);
    border: 1px solid var(--line);
  }
  .tag.ok {
    color: var(--good);
    border-color: var(--good);
  }
  .tag.no {
    color: var(--off);
  }
  .tag.fix {
    color: var(--ink);
    background: var(--panel);
  }
  .indent-1 {
    margin-left: 0.75rem;
  }
  .indent-2 {
    margin-left: 1.5rem;
  }
  code {
    font-size: 0.88rem;
    color: var(--ink);
    overflow-wrap: anywhere;
    word-break: break-word;
  }
</style>
