<script lang="ts">
  type ModeId = 'default' | 'accept-edits' | 'auto' | 'plan';

  const modes: {
    id: ModeId;
    label: string;
    indicator: string;
    flag: string;
    summary: string;
    actions: { label: string; outcome: string; auto: boolean }[];
  }[] = [
    {
      id: 'default',
      label: 'default',
      indicator: '(none shown)',
      flag: 'Set "agentMode": "" in settings.json or cycle with Shift+Tab',
      summary: 'Pauses for interactive diff review before file changes and asks before running terminal commands.',
      actions: [
        { label: 'Edit workspace file', outcome: 'Asks with inline diff preview (1 = accept, 2 = reject, f = full diff)', auto: false },
        { label: 'Create workspace file', outcome: 'Asks with addition-only diff preview', auto: false },
        { label: 'Run workspace test command', outcome: 'Asks before executing in terminal', auto: false },
        { label: 'Irreversible or outside-workspace write', outcome: 'Asks before executing or writing', auto: false },
      ],
    },
    {
      id: 'accept-edits',
      label: 'accept-edits',
      indicator: 'accept-edits',
      flag: 'agy --mode=accept-edits',
      summary: 'Auto-approves workspace file edits and creations, but still asks before running terminal commands.',
      actions: [
        { label: 'Edit workspace file', outcome: 'Applied automatically (including queued subagent writes)', auto: true },
        { label: 'Create workspace file', outcome: 'Created automatically inside workspace', auto: true },
        { label: 'Run workspace test command', outcome: 'Asks before executing in terminal', auto: false },
        { label: 'Irreversible or outside-workspace write', outcome: 'Asks before executing or writing', auto: false },
      ],
    },
    {
      id: 'auto',
      label: 'auto',
      indicator: 'auto',
      flag: 'agy --mode=auto (default since v1.5.7 where available)',
      summary: 'Auto-approves workspace edits, runs commands in the terminal sandbox, and auto-approves safe reversible commands.',
      actions: [
        { label: 'Edit workspace file', outcome: 'Applied automatically (including queued subagent writes)', auto: true },
        { label: 'Create workspace file', outcome: 'Created automatically inside workspace', auto: true },
        { label: 'Run workspace test command', outcome: 'Runs automatically in sandbox or via safety check', auto: true },
        { label: 'Irreversible or outside-workspace write', outcome: 'Still pauses and prompts for confirmation', auto: false },
      ],
    },
    {
      id: 'plan',
      label: 'plan',
      indicator: 'plan',
      flag: 'agy --mode=plan',
      summary: 'Prepends /plan to your prompts so the agent inspects files read-only and outlines steps before editing.',
      actions: [
        { label: 'Read & search codebase', outcome: 'Runs read-only tools to investigate and build a plan', auto: true },
        { label: 'Edit or create files', outcome: 'Deferred until you approve the plan and leave plan mode', auto: false },
        { label: 'Run workspace test command', outcome: 'Deferred during planning unless explicitly approved', auto: false },
        { label: 'Irreversible or outside-workspace write', outcome: 'Blocked / deferred during planning', auto: false },
      ],
    },
  ];

  let index = $state(0);
  const current = $derived(modes[index]);

  function cycle() {
    index = (index + 1) % modes.length;
  }
</script>

<div class="board">
  <div class="row">
    {#each modes as mode, i}
      <button type="button" aria-pressed={index === i} onclick={() => (index = i)}>
        {mode.label}
      </button>
    {/each}
    <button type="button" class="cycle" onclick={cycle}>Cycle (Shift+Tab)</button>
  </div>

  <p class="say" aria-live="polite">{current.summary}</p>

  <div class="meta">
    <div><span class="k">Status bar:</span> <code>{current.indicator}</code></div>
    <div><span class="k">Launch / config:</span> <code>{current.flag}</code></div>
  </div>

  <ul class="actions">
    {#each current.actions as action}
      <li class:auto={action.auto}>
        <span class="act">{action.label}</span>
        <span class="badge">{action.auto ? 'Auto' : 'Prompts'}</span>
        <span class="out">{action.outcome}</span>
      </li>
    {/each}
  </ul>
</div>

<style>
  .cycle { margin-left: auto; }
  .meta { display: grid; gap: 0.4rem; margin: 0.6rem 0; font-size: 0.95rem; }
  .k { color: var(--soft); }
  .actions { list-style: none; padding: 0; margin: 0.6rem 0 0; display: grid; gap: 0.45rem; }
  .actions li {
    display: grid;
    grid-template-columns: minmax(11rem, 1fr) auto;
    gap: 0.2rem 0.75rem;
    padding: 0.55rem 0.75rem;
    border: 1px solid var(--line);
    border-radius: 4px;
  }
  .actions li.auto {
    background: var(--raised);
    color: var(--ink);
    border-color: var(--good);
  }
  .act { font-weight: 600; }
  .badge { font-family: var(--code); font-size: 0.85rem; }
  .actions li.auto .badge { color: var(--good); }
  .out { grid-column: 1 / -1; font-size: 0.92rem; opacity: 0.9; }
</style>
