<script lang="ts">
  // Three stages of skill loading from https://code.claude.com/docs/en/skills.
  const stages = [
    {
      label: '1. Session start',
      inContext: ['name + description (from SKILL.md frontmatter)'],
      onDisk: ['SKILL.md body (instructions)', 'references/ and scripts/'],
      note: 'Claude sees what each skill does without loading its full instructions.',
    },
    {
      label: '2. Skill triggered',
      inContext: ['name + description', 'SKILL.md body (loaded on demand)'],
      onDisk: ['references/ and scripts/'],
      note: 'You type /skill-name, or Claude matches your request to the description.',
    },
    {
      label: '3. Supporting file used',
      inContext: ['name + description', 'SKILL.md body', 'Only the file or script output needed now'],
      onDisk: ['Unused reference files stay unread'],
      note: 'Heavy checklists and scripts stay out of context until a step asks for them.',
    },
  ];
  let at = $state(0);
</script>

<div class="board">
  <p class="say">Choose a stage to see what is in context and what stays on disk:</p>
  <div class="row" role="group" aria-label="Skill loading stage">
    {#each stages as s, i}
      <button type="button" aria-pressed={at === i} onclick={() => (at = i)}>{s.label}</button>
    {/each}
  </div>
  <div class="paper stage" aria-live="polite">
    <p><strong>In context:</strong> {stages[at].inContext.join(' → ')}</p>
    <p><strong>On disk:</strong> {stages[at].onDisk.join(', ')}</p>
    <p>{stages[at].note}</p>
  </div>
  <p class="say">Unlike CLAUDE.md, a skill keeps its full instructions on disk until needed.</p>
</div>

<style>
  .stage { padding: 0.5rem 0.8rem; margin: 0.6rem 0; border-left: 4px solid var(--focus); }
  .stage p { margin: 0.25rem 0; }
</style>
