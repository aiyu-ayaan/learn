<script lang="ts">
  const actions = [
    {
      id: 'resume',
      label: '/resume',
      cmd: '/resume (or agy -c / agy -r <id>)',
      chat: 'Reopens a saved conversation thread scoped to this directory.',
      files: 'Workspace files stay as they currently are on disk.',
      say: 'Pick up an earlier thread in the same workspace without starting from zero.',
    },
    {
      id: 'fork',
      label: '/fork',
      cmd: '/fork (alias /branch)',
      chat: 'Clones turns 1..3 into a new session ID and prints /resume <id> for the original.',
      files: 'Shared: both threads point at the same local workspace files.',
      say: 'Branch the conversation to try another idea. Use Git branches if you also want separate files.',
    },
    {
      id: 'rewind',
      label: '/rewind',
      cmd: '/rewind (alias /undo)',
      chat: 'Removes turns after the chosen prompt and puts that prompt back in the box.',
      files: 'Reverted: file edits made after that point are undone too.',
      say: 'Undo both the conversation and the workspace changes together.',
    },
    {
      id: 'transcript',
      label: 'Esc Esc (r)',
      cmd: 'Esc Esc on empty idle prompt, then r',
      chat: 'Rewinds the conversation to the chosen prompt for editing.',
      files: 'Untouched: keeps every file edit you made on disk.',
      say: 'In full-screen mode, Esc Esc opens transcript mode to search (/) or rewind chat only.',
    },
    {
      id: 'compact',
      label: '/compact',
      cmd: '/compact [next instruction]',
      chat: 'Summarizes turns 1..3 into one checkpoint inside the same session.',
      files: 'Untouched: workspace files stay as they are.',
      say: 'Free context window space mid-session without losing the thread.',
    },
  ] as const;

  let at = $state(0);
  const active = $derived(actions[at]);
</script>

<div class="board">
  <div class="row">
    {#each actions as action, i}
      <button type="button" aria-pressed={at === i} onclick={() => (at = i)}>
        {action.label}
      </button>
    {/each}
  </div>

  <p class="say" aria-live="polite">{active.say}</p>

  <svg viewBox="0 0 640 190" role="img" aria-label={`Diagram showing ${active.label} effect on conversation turns and workspace files`}>
    <rect x="12" y="16" width="616" height="72" rx="6" class="lane" />
    <text x="26" y="38" class="label">Conversation thread</text>

    <circle cx="80" cy="64" r="11" class="turn" />
    <text x="80" y="68" text-anchor="middle" class="tnum">1</text>
    <line x1="91" y1="64" x2="149" y2="64" class="edge" />

    <circle cx="160" cy="64" r="11" class="turn" />
    <text x="160" y="68" text-anchor="middle" class="tnum">2</text>
    <line x1="171" y1="64" x2="229" y2="64" class="edge" />

    <circle cx="240" cy="64" r="11" class={active.id === 'compact' ? 'turn dim' : 'turn'} />
    <text x="240" y="68" text-anchor="middle" class="tnum">3</text>

    {#if active.id === 'fork'}
      <path d="M 171 64 C 200 64, 200 40, 230 40 L 290 40" class="branch" fill="none" />
      <circle cx="290" cy="40" r="10" class="turn new" />
      <text x="312" y="44" class="note">New session ID (original stays saved)</text>
    {:else if active.id === 'rewind' || active.id === 'transcript'}
      <line x1="171" y1="64" x2="229" y2="64" class="cut" />
      <text x="270" y="68" class="note">Turns after #2 removed</text>
    {:else if active.id === 'compact'}
      <rect x="64" y="49" width="192" height="30" rx="15" class="summary" />
      <text x="160" y="68" text-anchor="middle" class="tnum">Summary checkpoint</text>
      <text x="274" y="68" class="note">Ready for next turn</text>
    {:else}
      <text x="270" y="68" class="note">Loaded from workspace history</text>
    {/if}

    <rect x="12" y="102" width="616" height="72" rx="6" class="lane" />
    <text x="26" y="124" class="label">Workspace files on disk</text>
    <rect x="26" y="136" width="588" height="26" rx="4" class={active.id === 'rewind' ? 'box warn' : 'box'} />
    <text x="38" y="153" class="filetext">{active.files}</text>
  </svg>

  <p class="cmd"><code>{active.cmd}</code> — {active.chat}</p>
</div>

<style>
  svg { width: 100%; height: auto; display: block; margin-top: 0.6rem; }
  .lane { fill: var(--panel); stroke: var(--line); }
  .label { fill: var(--soft); font-size: 12px; font-weight: 600; }
  .turn { fill: var(--raised); stroke: var(--ink); stroke-width: 1.5; }
  .turn.dim { opacity: 0.45; }
  .turn.new { fill: var(--good); stroke: var(--good); }
  .turn.new ~ .tnum { fill: var(--page); }
  .tnum { fill: var(--ink); font-size: 12px; font-family: var(--code); font-weight: 700; }
  .edge { stroke: var(--soft); stroke-width: 2; }
  .branch { stroke: var(--good); stroke-width: 2; }
  .cut { stroke: #f28b82; stroke-width: 2; stroke-dasharray: 4 3; }
  .summary { fill: var(--raised); stroke: var(--good); stroke-width: 1.5; }
  .note { fill: var(--ink); font-size: 12px; }
  .box { fill: var(--raised); stroke: var(--line); }
  .box.warn { stroke: #f28b82; }
  .filetext { fill: var(--ink); font-size: 12.5px; }
  .cmd { margin: 0.6rem 0 0; font-size: 0.92rem; color: var(--soft); }
</style>
