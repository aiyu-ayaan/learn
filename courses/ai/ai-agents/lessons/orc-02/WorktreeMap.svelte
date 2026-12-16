<script lang="ts">
  type Mode = 'collision' | 'isolated' | 'merged';

  const modes: { id: Mode; label: string; say: string }[] = [
    {
      id: 'collision',
      label: '1. Same directory',
      say: 'Two sessions share one working directory. Session B overwrites files while Session A is running tests.',
    },
    {
      id: 'isolated',
      label: '2. Two worktrees',
      say: 'Each session gets its own directory and branch while sharing one .git history. Edits and builds never collide.',
    },
    {
      id: 'merged',
      label: '3. Merge & remove',
      say: 'Merge the feature branch back into main, then remove the temporary worktree directory.',
    },
  ];

  let at = $state(0);
  const current = $derived(modes[at]);
</script>

<div class="board">
  <div class="row" role="group" aria-label="Worktree isolation stages">
    {#each modes as m, i}
      <button type="button" aria-pressed={at === i} onclick={() => (at = i)}>
        {m.label}
      </button>
    {/each}
  </div>

  <div class="diagram" role="img" aria-label={current.say}>
    <svg viewBox="0 0 560 190" width="100%" height="auto">
      {#if current.id === 'collision'}
        <rect x="35" y="18" width="150" height="44" rx="6" class="node" />
        <text x="110" y="38" text-anchor="middle" class="lbl">Session A</text>
        <text x="110" y="54" text-anchor="middle" class="sub">edits api.py + tests</text>

        <rect x="375" y="18" width="150" height="44" rx="6" class="node" />
        <text x="450" y="38" text-anchor="middle" class="lbl">Session B</text>
        <text x="450" y="54" text-anchor="middle" class="sub">edits api.py + checkout</text>

        <line x1="110" y1="62" x2="230" y2="108" class="edge warn" />
        <line x1="450" y1="62" x2="330" y2="108" class="edge warn" />

        <rect x="170" y="108" width="220" height="62" rx="6" class="node warn-box" />
        <text x="280" y="133" text-anchor="middle" class="lbl">One working tree (main)</text>
        <text x="280" y="153" text-anchor="middle" class="sub">Overwrites &amp; mixed git status</text>
      {:else if current.id === 'isolated'}
        <rect x="30" y="16" width="215" height="64" rx="6" class="node hi" />
        <text x="137" y="38" text-anchor="middle" class="lbl">repo/ (branch: main)</text>
        <text x="137" y="56" text-anchor="middle" class="sub">Session A · own files &amp; tests</text>

        <rect x="315" y="16" width="215" height="64" rx="6" class="node hi" />
        <text x="422" y="38" text-anchor="middle" class="lbl">.worktrees/fix-auth/</text>
        <text x="422" y="56" text-anchor="middle" class="sub">Session B · branch: worktree-fix-auth</text>

        <line x1="137" y1="80" x2="230" y2="120" class="edge" />
        <line x1="422" y1="80" x2="330" y2="120" class="edge" />

        <rect x="180" y="120" width="200" height="52" rx="6" class="node" />
        <text x="280" y="143" text-anchor="middle" class="lbl">Shared .git object store</text>
        <text x="280" y="160" text-anchor="middle" class="sub">Commits &amp; branches visible to both</text>
      {:else}
        <rect x="30" y="18" width="210" height="56" rx="6" class="node hi" />
        <text x="135" y="42" text-anchor="middle" class="lbl">repo/ (branch: main)</text>
        <text x="135" y="60" text-anchor="middle" class="sub">git merge --no-ff worktree-fix-auth</text>

        <rect x="320" y="18" width="210" height="56" rx="6" class="node faded" />
        <text x="425" y="42" text-anchor="middle" class="lbl">.worktrees/fix-auth/</text>
        <text x="425" y="60" text-anchor="middle" class="sub">Removed after merge</text>

        <line x1="320" y1="46" x2="240" y2="46" class="edge" />

        <rect x="145" y="114" width="270" height="54" rx="6" class="node" />
        <text x="280" y="138" text-anchor="middle" class="lbl">One clean history on main</text>
        <text x="280" y="156" text-anchor="middle" class="sub">Full test suite passes after merge</text>

        <line x1="135" y1="74" x2="230" y2="114" class="edge" />
      {/if}
    </svg>
  </div>

  <p class="say" aria-live="polite">{current.say}</p>
</div>

<style>
  .diagram {
    margin-top: 0.75rem;
    padding: 0.75rem;
    border: 1px solid var(--line, #34363e);
    border-radius: 6px;
    background: var(--panel, #282a30);
  }
  .node {
    fill: #1d1e22;
    stroke: #50535f;
    stroke-width: 1.5;
  }
  .node.hi {
    stroke: #1d7a4f;
    stroke-width: 2;
  }
  .node.warn-box {
    stroke: #e07a5f;
    stroke-width: 2;
  }
  .node.faded {
    stroke-dasharray: 5 4;
    opacity: 0.65;
  }
  .edge {
    stroke: #8cbcff;
    stroke-width: 1.75;
  }
  .edge.warn {
    stroke: #e07a5f;
    stroke-dasharray: 4 3;
  }
  .lbl {
    fill: #f4f4f2;
    font-size: 13px;
    font-weight: 600;
  }
  .sub {
    fill: #bcbec8;
    font-size: 11px;
  }
</style>
