<script lang="ts">
  const modes = [
    {
      label: '1. Built-in browser (manual)',
      say: 'Open the side-panel browser in the Antigravity App with Cmd+T (macOS) or Ctrl+T (Windows/Linux) to preview local apps, take 1-click screenshots, or quote text with Cmd+L / Ctrl+L.',
      surface: 'Antigravity App side panel',
      driver: 'You (manual preview & annotations)',
      profile: 'App session',
      extras: ['Cmd+T / Ctrl+T to open', 'Cmd+L / Ctrl+L to quote page text', '1-click screenshot into chat'],
    },
    {
      label: '2. Subagent in App (personal)',
      say: 'On personal accounts (v2.30.0+), the browser subagent runs inside the App side-panel browser with zero external setup and an isolated cookie profile.',
      surface: 'Antigravity App (built-in browser)',
      driver: 'Browser subagent (auto or /browser)',
      profile: 'Isolated, persistent cookie profile per account',
      extras: ['Zero setup', 'Parallel tabs & live cursor', 'Pause-and-resume sign-in handoff'],
    },
    {
      label: '3. Subagent in Chrome (CLI / IDE / Enterprise)',
      say: 'In the CLI, IDE, and Business/Enterprise accounts, /browser drives local Google Chrome (v144+) via Chrome DevTools MCP using your active Chrome profile.',
      surface: 'External Google Chrome (v144+)',
      driver: 'Chrome DevTools MCP server (npx)',
      profile: 'Your active Chrome cookies, extensions and sign-ins',
      extras: ['chrome://inspect/#remote-debugging', 'Lighthouse audits & performance traces', 'One /browser session at a time'],
    },
  ] as const;

  let at = $state(0);
  const current = $derived(modes[at]);
</script>

<div class="board">
  <div class="row" role="group" aria-label="Browser modes">
    {#each modes as mode, i}
      <button type="button" aria-pressed={at === i} onclick={() => (at = i)}>
        {mode.label}
      </button>
    {/each}
  </div>

  <div class="grid">
    <section class="card" aria-label="Browser architecture">
      <div class="card-head">{current.surface}</div>
      <dl class="specs">
        <div class="spec-row">
          <dt>Driven by</dt>
          <dd>{current.driver}</dd>
        </div>
        <div class="spec-row">
          <dt>Cookie profile</dt>
          <dd>{current.profile}</dd>
        </div>
      </dl>
    </section>

    <section class="card" aria-label="Key capabilities">
      <div class="card-head">What this mode gives you</div>
      <ul class="extras">
        {#each current.extras as item}
          <li>{item}</li>
        {/each}
      </ul>
    </section>
  </div>

  <p class="say" aria-live="polite">{current.say}</p>
</div>

<style>
  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(15rem, 1fr));
    gap: 1rem;
  }
  .card {
    background: var(--panel);
    border: 1px solid var(--line);
    border-radius: var(--radius-s);
    padding: 0.85rem;
    display: grid;
    gap: 0.65rem;
    align-content: start;
  }
  .card-head {
    font-weight: 700;
    color: var(--soft);
    font-size: 0.85rem;
    border-bottom: 1px solid var(--line);
    padding-bottom: 0.35rem;
  }
  .specs {
    margin: 0;
    display: grid;
    gap: 0.5rem;
  }
  .spec-row {
    display: grid;
    gap: 0.15rem;
  }
  dt {
    font-size: 0.78rem;
    color: var(--soft);
    font-weight: 700;
  }
  dd {
    margin: 0;
    font-size: 0.9rem;
    color: var(--ink);
    overflow-wrap: anywhere;
  }
  .extras {
    margin: 0;
    padding-left: 1.15rem;
    display: grid;
    gap: 0.4rem;
    font-size: 0.9rem;
    color: var(--ink);
  }
</style>
