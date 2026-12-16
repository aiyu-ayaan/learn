<script lang="ts">
  // Drawing comparing temporary session context with persistent disk files across sessions.
  let stage = $state<'s1' | 's2'>('s1');
  const text = $derived(
    stage === 's1'
      ? 'Session 1: the context window holds both AGENTS.md from disk and the chat-only rule ("Use 2-space tabs.").'
      : 'Session 2: the old context window is wiped. Only AGENTS.md on disk is loaded into the new session.',
  );
</script>

<div class="board">
  <div class="row" role="group" aria-label="Session state">
    <button type="button" aria-pressed={stage === 's1'} onclick={() => (stage = 's1')}>
      End of session 1
    </button>
    <button type="button" aria-pressed={stage === 's2'} onclick={() => (stage = 's2')}>
      Start of session 2
    </button>
  </div>

  <svg viewBox="0 0 420 185" role="img" aria-label={text}>
    <text x="15" y="22" class="label">Context window (session memory)</text>
    <rect x="15" y="32" width="180" height="135" rx="6" class="box" />
    <rect x="27" y="46" width="156" height="36" rx="4" class="cell" />
    <text x="37" y="69" class="t">AGENTS.md: Use pnpm.</text>

    {#if stage === 's1'}
      <rect x="27" y="92" width="156" height="36" rx="4" class="cell" />
      <text x="37" y="115" class="t">chat: 2-space tabs</text>
    {:else}
      <rect x="27" y="92" width="156" height="36" rx="4" class="gone" />
      <text x="37" y="115" class="muted">chat cleared</text>
    {/if}

    <text x="235" y="22" class="label">Disk (persists)</text>
    <rect x="235" y="32" width="170" height="135" rx="6" class="box" />
    <rect x="247" y="46" width="146" height="36" rx="4" class="cell" />
    <text x="257" y="69" class="t">AGENTS.md: Use pnpm.</text>

    {#if stage === 's2'}
      <line x1="247" y1="64" x2="185" y2="64" stroke="var(--focus)" stroke-width="2" />
      <polygon points="185,64 193,60 193,68" fill="var(--focus)" />
    {/if}
  </svg>

  <p class="say" aria-live="polite">{text}</p>
</div>

<style>
  svg { width: 100%; max-width: 34rem; height: auto; }
  .box { fill: var(--panel); stroke: var(--line); }
  .cell { fill: var(--paper); stroke: var(--paper-rule); }
  .gone { fill: none; stroke: var(--soft); stroke-dasharray: 4 3; }
  .t { font: 700 12px var(--code); fill: var(--paper-ink); }
  .label { font: 600 12px var(--sans); fill: var(--soft); }
  .muted { font: 12px var(--code); fill: var(--soft); }
</style>
