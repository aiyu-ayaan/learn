<script lang="ts">
  const surfaces = [
    {
      id: 'app',
      name: 'Antigravity App',
      where: 'Standalone desktop window',
      bestFor: 'Parallel tasks, visual plan and diff review, built-in browser, Automations, SSH folders',
      extra: 'Supports Software Engineering and Knowledge Work layouts (personal accounts).',
      say: 'The App gives you a full desktop workspace with side-panel artifacts, diffs, and parallel threads.',
    },
    {
      id: 'ide',
      name: 'IDE extensions',
      where: 'Inside your code editor',
      bestFor: 'Hands-on editing and debugging beside your cursor (VS Code, JetBrains, Zed, Xcode, Eclipse, Visual Studio)',
      extra: 'Shares open editor tabs, cursor selection, and diagnostics with the Agent side panel.',
      say: 'IDE extensions keep the agent docked beside your files with inline edit previews.',
    },
    {
      id: 'cli',
      name: 'Antigravity CLI (agy)',
      where: 'Terminal, SSH, or CI',
      bestFor: 'Keyboard-first terminal sessions, remote servers over SSH, and scripted runs with agy -p',
      extra: 'Terminal preferences, shortcuts, and extra CLI skill folders stay in the CLI.',
      say: 'The CLI runs the same assistant in your shell, interactively or as a single command with agy -p.',
    },
  ];

  let at = $state(0);
</script>

<div class="board">
  <div class="row">
    {#each surfaces as s, i}
      <button type="button" aria-pressed={at === i} onclick={() => (at = i)}>
        {s.name}
      </button>
    {/each}
  </div>

  <div class="diagram" aria-label="Antigravity surfaces connected to one shared core">
    <div class="cards">
      {#each surfaces as s, i}
        <div class="surface" class:active={at === i}>
          <div class="title">{s.name}</div>
          <div class="where">{s.where}</div>
          <p class="best">{s.bestFor}</p>
          <p class="extra">{s.extra}</p>
        </div>
      {/each}
    </div>

    <div class="connectors" aria-hidden="true">
      <span class:lit={at === 0}>│</span>
      <span class:lit={at === 1}>│</span>
      <span class:lit={at === 2}>│</span>
    </div>

    <div class="shared">
      <div class="shared-title">Shared across all three surfaces</div>
      <div class="shared-items">
        <span>Google sign-in</span>
        <span>.agents/ project instructions &amp; skills</span>
        <span>~/.gemini/config/ global config</span>
        <span>App-installed plugins</span>
      </div>
    </div>
  </div>

  <p class="say" aria-live="polite">{surfaces[at].say}</p>
</div>

<style>
  .diagram {
    display: grid;
    gap: 0.5rem;
  }
  .cards {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(13rem, 1fr));
    gap: 0.75rem;
  }
  .surface {
    background: var(--panel);
    border: 1.5px solid var(--line);
    border-radius: var(--radius-s);
    padding: 0.85rem 1rem;
    display: grid;
    gap: 0.35rem;
    align-content: start;
  }
  .surface.active {
    border-color: var(--ink);
    background: var(--raised);
  }
  .title {
    font-weight: 700;
    color: var(--ink);
  }
  .where {
    font-size: 0.85rem;
    color: var(--good);
    font-weight: 600;
  }
  .best, .extra {
    font-size: 0.88rem;
    color: var(--soft);
    line-height: 1.45;
  }
  .extra {
    color: var(--off);
  }
  .connectors {
    display: none;
  }
  @media (min-width: 46rem) {
    .connectors {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      text-align: center;
      color: var(--line);
      font-family: var(--code);
      line-height: 1;
    }
    .connectors span.lit {
      color: var(--ink);
      font-weight: 700;
    }
  }
  .shared {
    background: var(--panel);
    border: 1.5px solid var(--line);
    border-radius: var(--radius-s);
    padding: 0.85rem 1rem;
    display: grid;
    gap: 0.5rem;
  }
  .shared-title {
    font-weight: 700;
    font-size: 0.92rem;
    color: var(--ink);
  }
  .shared-items {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem 0.6rem;
  }
  .shared-items span {
    background: var(--code-bg);
    border: 1px solid var(--line);
    border-radius: 4px;
    padding: 0.2rem 0.55rem;
    font-size: 0.85rem;
    color: var(--soft);
  }
</style>
