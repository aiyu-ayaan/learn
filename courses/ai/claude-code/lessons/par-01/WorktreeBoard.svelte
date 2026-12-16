<script lang="ts">
  // Claude Code 2.1.348, git 2.43.0. A drawing of the rule: one checkout holds one copy of each file.
  let worktrees = $state(false);
  let a = $state(false);
  let b = $state(false);
  function reset() { a = false; b = false; }
</script>
<div class="board">
  <p class="say">Two sessions edit <code>calc.py</code> at the same time.</p>
  <div class="row" role="group" aria-label="Setup">
    <button type="button" aria-pressed={!worktrees} onclick={() => { worktrees = false; reset(); }}>One checkout</button>
    <button type="button" aria-pressed={worktrees} onclick={() => { worktrees = true; reset(); }}>One worktree each</button>
  </div>
  <div class="row">
    <button type="button" onclick={() => (a = true)}>Session A edits calc.py</button>
    <button type="button" onclick={() => (b = true)}>Session B edits calc.py</button>
    <button type="button" onclick={reset}>Reset</button>
  </div>
  <div class="grid" aria-live="polite">
    {#if !worktrees}
      <div class="paper"><strong>shop/</strong> (branch main)<br /><code>calc.py</code>: {a && b ? 'both edits in one file, mixed' : a ? "A's edit" : b ? "B's edit" : 'unchanged'}</div>
    {:else}
      <div class="paper"><strong>shop/</strong> (branch main)<br /><code>calc.py</code>: unchanged</div>
      <div class="paper"><strong>.claude/worktrees/a/</strong> (branch worktree-a)<br /><code>calc.py</code>: {a ? "A's edit" : 'unchanged'}</div>
      <div class="paper"><strong>.claude/worktrees/b/</strong> (branch worktree-b)<br /><code>calc.py</code>: {b ? "B's edit" : 'unchanged'}</div>
    {/if}
  </div>
  <p class="say" aria-live="polite">
    {#if !worktrees}One folder holds one copy of each file. Both sessions write into it and read each other's half-finished edits.
    {:else if a && b}Each session has its own copy. Both edited the same line, so the clash shows up later, at git merge, where you can read it.
    {:else}Each session has its own folder and branch. The main checkout does not change.{/if}
  </p>
</div>
<style>
  .grid { display: grid; gap: 0.5rem; margin: 0.6rem 0; }
  .grid .paper { padding: 0.5rem 0.8rem; }
</style>
