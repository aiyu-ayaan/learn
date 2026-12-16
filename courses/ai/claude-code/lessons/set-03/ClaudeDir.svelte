<script lang="ts">
  // Claude Code 2.1.349 docs: "Explore the .claude directory".
  const items = [
    { path: 'CLAUDE.md', when: 'Session start', what: 'Instructions Claude reads as guidance. Nothing enforces them.' },
    { path: '.mcp.json', when: 'Session start, for approved servers', what: 'MCP servers the whole team uses.' },
    { path: '.claude/settings.json', when: 'Session start; most edits apply live', what: 'Permissions, hooks and more. Enforced whether Claude follows them or not.' },
    { path: '.claude/settings.local.json', when: 'Session start; most edits apply live', what: 'Your personal settings for this project. Keep it out of git.' },
    { path: '.claude/rules/', when: 'Session start, or when a file matching paths: is read', what: 'Instructions split into topic files. Guidance, like CLAUDE.md.' },
    { path: '.claude/skills/', when: 'When you or Claude invoke the skill', what: 'One folder per skill, with a SKILL.md.' },
    { path: '.claude/commands/', when: 'When invoked as /name', what: 'Single-file commands. A skill is the better choice for new ones.' },
    { path: '.claude/output-styles/', when: 'Startup. Restart after a change', what: 'One Markdown file per output style.' },
    { path: '.claude/agents/', when: 'When a subagent is invoked', what: 'One Markdown file per subagent, with its own prompt, tools and model.' },
    { path: '~/.claude/settings.json', when: 'Session start; most edits apply live', what: 'Your settings for every project on this machine.' },
    { path: '~/.claude/projects/', when: 'MEMORY.md at session start', what: 'Auto memory, and the transcripts of your sessions.' },
    { path: '~/.claude.json', when: 'Session start', what: 'Account, trust decisions, personal MCP servers. Claude Code writes it for itself.' },
  ];
  let at = $state(2);
</script>
<div class="board">
  <p class="say">Pick a path to see what it does and when it loads.</p>
  <div class="row" role="group" aria-label="Paths">
    {#each items as it, i}<button type="button" aria-pressed={at === i} onclick={() => (at = i)}><code>{it.path}</code></button>{/each}
  </div>
  <div class="paper detail" aria-live="polite">
    <p><strong>When it loads:</strong> {items[at].when}</p>
    <p>{items[at].what}</p>
  </div>
</div>
<style>
  .detail { padding: 0.6rem 0.9rem; margin-top: 0.6rem; border-left: 4px solid var(--focus); }
  .detail p { margin: 0.2rem 0; }
</style>
