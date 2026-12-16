<script lang="ts">
  // Claude Code 2.1.349. Names and results come from the plugin overview page of the documentation and from `claude plugin validate` runs.
  const files = [
    { path: '.claude-plugin/plugin.json', gives: 'The plugin name, full-plugin. Every skill and agent gets it as a prefix.' },
    { path: 'skills/review/SKILL.md', gives: 'A skill. You run it as /full-plugin:review.' },
    { path: 'agents/security-reviewer.md', gives: 'A subagent Claude can delegate to, named full-plugin:security-reviewer.' },
    { path: 'hooks/hooks.json', gives: 'Hooks that run on lifecycle events, such as after Write or Edit.' },
    { path: '.mcp.json', gives: 'An MCP server, shown in /mcp as plugin:full-plugin:db.' },
  ];
  let pick = $state(0);
</script>
<div class="board">
  <p class="say">One plugin folder, <code>full-plugin/</code>. Press a file:</p>
  <div class="row" role="group" aria-label="Plugin files">
    {#each files as f, i}<button type="button" aria-pressed={pick === i} onclick={() => (pick = i)}>{f.path}</button>{/each}
  </div>
  <div class="paper out" aria-live="polite">
    <code>{files[pick].path}</code>
    <p>{files[pick].gives}</p>
  </div>
  <p class="say">Claude Code loads all five as one unit.</p>
</div>
<style>
  .out { padding: 0.6rem 0.8rem; margin: 0.6rem 0; border-left: 4px solid var(--focus); }
  .out p { margin: 0.3rem 0 0; }
  code { overflow-wrap: anywhere; }
</style>
