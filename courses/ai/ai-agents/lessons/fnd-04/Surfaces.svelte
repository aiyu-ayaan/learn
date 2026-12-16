<script lang="ts">
  const surfaces = [
    {
      id: 'terminal',
      name: 'Terminal (CLI)',
      runsOn: 'Local machine',
      strength: 'Scripts, SSH, headless runs (-p), and full shell control',
      notes: 'Commands like claude and agy run directly in your shell.',
      say: 'Terminal CLIs run locally and fit scripts, SSH servers, and headless -p prompts.',
    },
    {
      id: 'ide',
      name: 'IDE extension',
      runsOn: 'Local machine',
      strength: 'Inline diffs beside your cursor and open editor tabs',
      notes: 'Shares active files, selection, and editor diagnostics.',
      say: 'IDE extensions keep the agent docked beside your code in VS Code, JetBrains, and other editors.',
    },
    {
      id: 'desktop',
      name: 'Desktop app',
      runsOn: 'Local machine',
      strength: 'Visual diff review, plan panels, and parallel sessions',
      notes: 'Adds desktop UI features while still editing your local repo.',
      say: 'The desktop app gives you visual review panels and side-by-side sessions on your machine.',
    },
    {
      id: 'cloud',
      name: 'Cloud / Web',
      runsOn: 'Managed remote VM',
      strength: 'Keeps running after you close your laptop or disconnect',
      notes: 'Works on repositories without needing local setup.',
      say: 'Cloud sessions run on remote machines and keep going even when your local device is offline.',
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

  <div class="grid" aria-label="Four places an agent runs">
    {#each surfaces as s, i}
      <div class="card" class:active={at === i}>
        <div class="card-head">
          <span class="title">{s.name}</span>
          <span class="where">{s.runsOn}</span>
        </div>
        <p class="strength">{s.strength}</p>
        <p class="notes">{s.notes}</p>
      </div>
    {/each}
  </div>

  <div class="shared">
    <div class="shared-title">Shared across local surfaces on the same repo</div>
    <div class="shared-items">
      <span>Project instructions (CLAUDE.md / .agents/)</span>
      <span>Git repository &amp; branch</span>
      <span>Account sign-in</span>
    </div>
  </div>

  <p class="say" aria-live="polite">{surfaces[at].say}</p>
</div>

<style>
  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(12rem, 1fr));
    gap: 0.65rem;
  }
  .card {
    background: var(--panel);
    border: 1.5px solid var(--line);
    border-radius: var(--radius-s);
    padding: 0.75rem 0.9rem;
    display: grid;
    gap: 0.35rem;
    align-content: start;
  }
  .card.active {
    border-color: var(--ink);
    background: var(--raised);
  }
  .card-head {
    display: grid;
    gap: 0.15rem;
  }
  .title {
    font-weight: 700;
    color: var(--ink);
    font-size: 0.95rem;
  }
  .where {
    font-size: 0.8rem;
    color: var(--good);
    font-weight: 600;
  }
  .strength,
  .notes {
    font-size: 0.85rem;
    color: var(--soft);
    line-height: 1.4;
    margin: 0;
  }
  .notes {
    color: var(--off);
  }
  .shared {
    background: var(--panel);
    border: 1px dashed var(--line);
    border-radius: var(--radius-s);
    padding: 0.75rem 0.9rem;
    display: grid;
    gap: 0.45rem;
  }
  .shared-title {
    font-size: 0.88rem;
    font-weight: 700;
    color: var(--ink);
  }
  .shared-items {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem 0.55rem;
  }
  .shared-items span {
    background: var(--code-bg);
    border: 1px solid var(--line);
    border-radius: 4px;
    padding: 0.2rem 0.5rem;
    font-size: 0.82rem;
    color: var(--soft);
  }
</style>
