<script lang="ts">
  // Five hook points of one turn. The events and their order come from the hooks reference and from a real run with Claude Code 2.1.348.
  const points = [
    { name: 'SessionStart', when: 'The session begins or resumes', use: 'Print the current branch so Claude knows it.' },
    { name: 'UserPromptSubmit', when: 'You send a prompt, before Claude reads it', use: 'Block a prompt that contains a password.' },
    { name: 'PreToolUse', when: 'Claude has chosen a tool and its arguments, before the tool runs', use: 'Deny rm, or ask a person first.' },
    { name: 'PostToolUse', when: 'The tool has finished', use: 'Run the tests after every edit.' },
    { name: 'Stop', when: 'Claude has finished its answer', use: 'Send Claude back to work if a check still fails.' },
  ];
  let at = $state(2);
</script>
<div class="board">
  <p class="say">Choose a point in the turn:</p>
  <div class="row" role="group" aria-label="Hook point">
    {#each points as p, i}<button type="button" aria-pressed={at === i} onclick={() => (at = i)}>{p.name}</button>{/each}
  </div>
  <div class="paper pt" aria-live="polite">
    <p><strong>{points[at].name}</strong> fires when: {points[at].when}.</p>
    <p>Your script runs here, receives JSON on stdin, and answers with an exit code or JSON.</p>
    <p>Example use: {points[at].use}</p>
  </div>
  <p class="say">CLAUDE.md asks Claude to behave. A hook at one of these points runs your code, every time.</p>
</div>
<style>
  .pt { padding: 0.5rem 0.8rem; margin: 0.6rem 0; border-left: 4px solid var(--focus); }
  .pt p { margin: 0.25rem 0; }
</style>
