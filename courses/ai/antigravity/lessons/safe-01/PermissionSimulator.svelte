<script lang="ts">
  type LevelId = 'request-review' | 'auto' | 'turbo';
  type SurfaceId = 'app' | 'cli';

  const levels: {
    id: LevelId;
    appLabel: string;
    cliLabel: string;
    summary: Record<SurfaceId, string>;
    config: Record<SurfaceId, string>;
    rows: Record<SurfaceId, { label: string; status: string; auto: boolean }[]>;
  }[] = [
    {
      id: 'request-review',
      appLabel: 'Request Review (default)',
      cliLabel: 'default (+ --sandbox)',
      summary: {
        app: 'Commands run inside the terminal sandbox when available; commands outside the sandbox, non-workspace edits, MCP tools, and web requests ask first.',
        cli: 'default asks before file edits and terminal commands. Adding --sandbox confines commands to your workspace and temp dirs with no network.',
      },
      config: {
        app: 'Settings > General > Global Permissions > Permission Preset: Request Review',
        cli: 'agy --sandbox (or Shift+Tab until the mode indicator clears)',
      },
      rows: {
        app: [
          { label: 'Terminal sandbox', status: 'On when available', auto: true },
          { label: 'Edit workspace file', status: 'Allowed automatically', auto: true },
          { label: 'Run sandboxed command', status: 'Allowed inside sandbox; asks outside', auto: true },
          { label: 'MCP & Web requests', status: 'Asks before running', auto: false },
        ],
        cli: [
          { label: 'Terminal sandbox', status: 'Off in default; on with --sandbox', auto: false },
          { label: 'Edit workspace file', status: 'Asks with inline diff preview', auto: false },
          { label: 'Run terminal command', status: 'Asks before executing', auto: false },
          { label: 'MCP & Web requests', status: 'Asks before running', auto: false },
        ],
      },
    },
    {
      id: 'auto',
      appLabel: 'Auto',
      cliLabel: 'auto (CLI default)',
      summary: {
        app: 'Commands run in the sandbox by default; safe, reversible host commands and safe non-replacing file edits proceed automatically while risky ones pause.',
        cli: 'Default since v1.5.7 where the sandbox is available. Auto-approves workspace edits and runs safe commands automatically; risky host actions still ask.',
      },
      config: {
        app: 'Settings > General > Global Permissions > Permission Preset: Auto',
        cli: 'agy --mode=auto (or Shift+Tab to auto)',
      },
      rows: {
        app: [
          { label: 'Terminal sandbox', status: 'On (required for Auto)', auto: true },
          { label: 'Workspace & safe VCS edits', status: 'Allowed automatically', auto: true },
          { label: 'Command outside sandbox', status: 'Checked automatically; risky asks', auto: true },
          { label: 'MCP & Web requests', status: 'Asks before running', auto: false },
        ],
        cli: [
          { label: 'Terminal sandbox', status: 'On automatically', auto: true },
          { label: 'Edit workspace file', status: 'Allowed automatically', auto: true },
          { label: 'Run safe command', status: 'Runs in sandbox or via safety check', auto: true },
          { label: 'Irreversible host write', status: 'Pauses and asks', auto: false },
        ],
      },
    },
    {
      id: 'turbo',
      appLabel: 'Turbo',
      cliLabel: '--dangerously-skip-permissions',
      summary: {
        app: 'Turns off the terminal sandbox and skips most approval prompts with full filesystem access. Explicit Deny rules and sensitive browser prompts still apply.',
        cli: 'Auto-approves all tool permission requests without prompting and disables sandbox prompts. Explicit Deny rules still block matching actions.',
      },
      config: {
        app: 'Settings > General > Global Permissions > Permission Preset: Turbo',
        cli: 'agy --dangerously-skip-permissions',
      },
      rows: {
        app: [
          { label: 'Terminal sandbox', status: 'Off', auto: false },
          { label: 'File access', status: 'Full filesystem (unless Deny rule)', auto: true },
          { label: 'Terminal commands', status: 'Allowed unrestricted', auto: true },
          { label: 'MCP & Web', status: 'Allowed (uploads & Deny still block)', auto: true },
        ],
        cli: [
          { label: 'Terminal sandbox', status: 'Off', auto: false },
          { label: 'File access', status: 'Auto-approved (unless Deny rule)', auto: true },
          { label: 'Terminal commands', status: 'Auto-approved without prompting', auto: true },
          { label: 'Explicit Deny rules', status: 'Still block matching actions', auto: false },
        ],
      },
    },
  ];

  let surface = $state<SurfaceId>('app');
  let levelIndex = $state(0);

  const current = $derived(levels[levelIndex]);
</script>

<div class="board">
  <div class="row controls">
    <div class="group" role="group" aria-label="Surface">
      <button type="button" aria-pressed={surface === 'app'} onclick={() => (surface = 'app')}>
        Antigravity App
      </button>
      <button type="button" aria-pressed={surface === 'cli'} onclick={() => (surface = 'cli')}>
        Antigravity CLI
      </button>
    </div>
    <div class="group" role="group" aria-label="Permission level">
      {#each levels as level, i}
        <button type="button" aria-pressed={levelIndex === i} onclick={() => (levelIndex = i)}>
          {surface === 'app' ? level.appLabel : level.cliLabel}
        </button>
      {/each}
    </div>
  </div>

  <p class="say" aria-live="polite">{current.summary[surface]}</p>

  <div class="meta">
    <span class="k">Where to set it:</span>
    <code>{current.config[surface]}</code>
  </div>

  <ul class="actions">
    {#each current.rows[surface] as row}
      <li class:auto={row.auto}>
        <span class="act">{row.label}</span>
        <span class="badge">{row.auto ? 'Auto / On' : 'Asks / Off'}</span>
        <span class="out">{row.status}</span>
      </li>
    {/each}
  </ul>
</div>

<style>
  .controls { flex-wrap: wrap; gap: 0.5rem; }
  .group { display: flex; flex-wrap: wrap; gap: 0.35rem; }
  .meta {
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem 0.6rem;
    margin: 0.6rem 0;
    font-size: 0.92rem;
    overflow-wrap: anywhere;
  }
  .k { color: var(--soft); }
  .actions { list-style: none; padding: 0; margin: 0.6rem 0 0; display: grid; gap: 0.45rem; }
  .actions li {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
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
