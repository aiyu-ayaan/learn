<script lang="ts">
  // Run with Claude Code 2.1.348 and a stdio server named "notes". The three kinds and their names come from a real run.
  const kinds = [
    { id: 'tool', label: 'Tool', name: 'mcp__notes__add_note', who: 'Claude decides to call it, under your permission rules', does: 'Does something: saves a note.' },
    { id: 'resource', label: 'Resource', name: '@notes:notes://today', who: 'You mention it with @ in your prompt. Claude can also read it with its own list and read tools', does: 'Gives content to read: today\'s notes.' },
    { id: 'prompt', label: 'Prompt', name: '/mcp__notes__summarize', who: 'You type it as a command', does: 'Gives a ready-made prompt, with arguments.' },
  ];
  let pick = $state(0);
  const k = $derived(kinds[pick]);
</script>
<div class="board">
  <p class="say">One server named <code>notes</code> can offer three kinds of thing. Pick one:</p>
  <div class="row" role="group" aria-label="Kind">
    {#each kinds as x, i}<button type="button" aria-pressed={pick === i} onclick={() => (pick = i)}>{x.label}</button>{/each}
  </div>
  <div class="paper box" aria-live="polite">
    <p><strong>In Claude Code it is called:</strong> <code>{k.name}</code></p>
    <p><strong>It gives Claude:</strong> {k.does}</p>
    <p><strong>Who starts it:</strong> {k.who}</p>
  </div>
</div>
<style>
  .box { padding: 0.6rem 0.9rem; margin: 0.6rem 0; }
  .box p { margin: 0.25rem 0; overflow-wrap: anywhere; }
</style>
