<script lang="ts">
  // When auto mode falls back to prompting: 3 blocks in a row or 20 in total (permission-modes page).
  let row = $state(0);
  let total = $state(0);
  let log = $state<string[]>([]);
  const paused = $derived(row >= 3 || total >= 20);
  function block() { if (paused) return; row++; total++; log.push('blocked'); }
  function ok() { if (paused) return; row = 0; log.push('allowed'); }
  function reset() { row = 0; total = 0; log = []; }
</script>
<div class="board">
  <p class="say">The classifier reviews each action. Send actions and watch the counters.</p>
  <div class="row">
    <button type="button" onclick={ok} disabled={paused}>Action allowed</button>
    <button type="button" onclick={block} disabled={paused}>Action blocked</button>
    <button type="button" onclick={reset}>Reset</button>
  </div>
  <p class="paper say" aria-live="polite">In a row: <strong>{row}</strong> of 3. Total: <strong>{total}</strong> of 20. {paused ? 'Auto mode pauses and Claude Code prompts you again.' : 'Auto mode is running.'}</p>
  <p class="say">Last: {log.slice(-8).join(', ') || 'nothing yet'}</p>
</div>
