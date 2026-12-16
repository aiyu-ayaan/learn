<script lang="ts">
  // What a subagent sees at start. The rules come from the "Fork the current conversation" section of the sub-agents page (Claude Code 2.1.348).
  const history = ['You: add a login form', 'Claude: edits form.tsx', 'You: use REST for the API', 'Claude: edits api.ts', 'You: now draft tests for it'];
  let kind = $state<'fork' | 'fresh'>('fork');
  const rows = $derived(
    kind === 'fork'
      ? { sees: history, cache: 'Shares the parent\'s prompt cache, so the first request is cheaper', tools: 'Same system prompt, tools and model as your conversation' }
      : { sees: ['Only the prompt Claude writes for it'], cache: 'Has its own prompt cache', tools: 'System prompt and tools from its definition file' },
  );
</script>
<div class="board">
  <p class="say">Claude starts a helper for “draft unit tests”. Which kind?</p>
  <div class="row" role="group" aria-label="Kind of subagent">
    <button type="button" aria-pressed={kind === 'fork'} onclick={() => (kind = 'fork')}>Fork</button>
    <button type="button" aria-pressed={kind === 'fresh'} onclick={() => (kind = 'fresh')}>Fresh subagent</button>
  </div>
  <div class="paper" aria-live="polite">
    <strong>It starts with:</strong>
    <ol>{#each rows.sees as m}<li>{m}</li>{/each}</ol>
  </div>
  <p class="say" aria-live="polite">{rows.tools}. {rows.cache}.</p>
  <p class="say">In both cases only the final result comes back to your conversation.</p>
</div>
<style>
  .paper { padding: 0.5rem 0.8rem; margin: 0.5rem 0; }
  ol { margin: 0.3rem 0 0; padding-left: 1.3rem; }
</style>
