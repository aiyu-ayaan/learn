<script lang="ts">
  // Illustrates how text splits into pieces and how tool outputs multiply token counts.
  const presets = [
    {
      label: 'Short prompt',
      text: 'Fix the failing test in src/math.ts',
      pieces: ['Fix', ' ', 'the', ' ', 'failing', ' ', 'test', ' ', 'in', ' ', 'src', '/', 'math', '.', 'ts'],
      toolLabel: 'Tool: read src/math.ts (4 lines)',
      toolPieces: ['export', ' ', 'function', ' ', 'add', '(', 'a', ',', ' ', 'b', ')', ' ', '{', '\n  ', 'return', ' ', 'a', ' ', '-', ' ', 'b', ';', '\n', '}'],
      say: 'A short prompt is only a handful of pieces. Reading even a four-line file adds more pieces than the prompt itself.',
    },
    {
      label: 'File path & symbols',
      text: 'src/billing/renewal_v2.ts:42',
      pieces: ['src', '/', 'billing', '/', 'renewal', '_', 'v', '2', '.', 'ts', ':', '42'],
      toolLabel: 'Tool: git diff --stat',
      toolPieces: ['src', '/', 'billing', '/', 'renewal', '_', 'v', '2', '.', 'ts', ' | ', '14', ' +++', '---', '\n', '1', ' file', ' changed', ',', ' 7', ' insertions', '(+)', ',', ' 7', ' deletions', '(-)'],
      say: 'Punctuation, underscores, numbers, and slashes often split into their own tokens.',
    },
    {
      label: 'Failing test log',
      text: 'Run npm test -- renewal.test.ts',
      pieces: ['Run', ' ', 'npm', ' ', 'test', ' ', '--', ' ', 'renewal', '.', 'test', '.', 'ts'],
      toolLabel: 'Tool: test runner stack trace',
      toolPieces: [
        'FAIL', ' ', 'tests', '/', 'renewal', '.', 'test', '.', 'ts', '\n',
        'Expected', ':', ' ', '2026', '-', '03', '-', '01', '\n',
        'Received', ':', ' ', '2026', '-', '02', '-', '28', '\n',
        'at', ' ', 'Object', '.', '<anonymous>', ' (', 'tests', '/', 'renewal', '.', 'test', '.', 'ts', ':', '19', ':', '11', ')',
      ],
      say: 'Stack traces, dates, and file paths inside tool output quickly outnumber the user prompt.',
    },
  ];

  let at = $state(0);
  let includeTool = $state(true);

  const current = $derived(presets[at]);
  const promptCount = $derived(current.pieces.length);
  const toolCount = $derived(includeTool ? current.toolPieces.length : 0);
  const totalCount = $derived(promptCount + toolCount);
</script>

<div class="board">
  <div class="row">
    {#each presets as preset, i}
      <button type="button" aria-pressed={at === i} onclick={() => (at = i)}>
        {preset.label}
      </button>
    {/each}
    <button type="button" aria-pressed={includeTool} onclick={() => (includeTool = !includeTool)}>
      {includeTool ? 'Tool output: shown' : 'Tool output: hidden'}
    </button>
  </div>

  <div class="section">
    <div class="label">Prompt ({promptCount} pieces)</div>
    <div class="pieces">
      {#each current.pieces as p}
        <span class="paper mono piece">{p === ' ' ? '·' : p}</span>
      {/each}
    </div>
  </div>

  {#if includeTool}
    <div class="section">
      <div class="label">{current.toolLabel} ({toolCount} pieces)</div>
      <div class="pieces">
        {#each current.toolPieces as p}
          <span class="paper mono piece">{p === ' ' ? '·' : p === '\n' ? '↵' : p === '\n  ' ? '↵··' : p}</span>
        {/each}
      </div>
    </div>
  {/if}

  <p class="say" aria-live="polite">
    Total in this turn: <b>{totalCount}</b> pieces ({promptCount} prompt + {toolCount} tool output). {current.say}
  </p>
</div>

<style>
  .section {
    display: grid;
    gap: 0.35rem;
  }
  .label {
    font-size: 0.85rem;
    font-weight: 700;
    color: var(--soft);
  }
  .pieces {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
  }
  .piece {
    padding: 0.15rem 0.4rem;
    font-size: 0.84rem;
    font-weight: 700;
  }
</style>
