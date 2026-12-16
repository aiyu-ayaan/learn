<script lang="ts">
  // Claude Code 2.1.349 docs: settings precedence. The model rows match real runs; the managed row is from the docs only.
  const layers = ['--model flag', 'ANTHROPIC_MODEL', 'managed settings', '--settings', 'settings.local.json', '.claude/settings.json', '~/.claude/settings.json'];
  const models = ['', 'haiku', 'sonnet', 'opus'];
  let value = $state<string[]>(['', '', '', '', 'sonnet', 'haiku', '']);
  const winner = $derived(layers.findIndex((_, i) => value[i] !== ''));
</script>
<div class="board">
  <p class="say">Set the <code>model</code> in any layer. The highest layer that sets it wins.</p>
  <ul class="stack">
    {#each layers as l, i}
      <li class="paper" class:win={winner === i}>
        <label>
          <code>{l}</code>
          <select bind:value={value[i]} aria-label={'model in ' + l}>
            {#each models as m}<option value={m}>{m || 'not set'}</option>{/each}
          </select>
        </label>
        {#if winner === i}<strong>wins</strong>{/if}
      </li>
    {/each}
  </ul>
  <p class="say" aria-live="polite">{winner < 0 ? 'Nothing sets a model, so the default model runs.' : `The session runs ${value[winner]}, from ${layers[winner]}.`}</p>
</div>
<style>
  .stack { list-style: none; margin: 0.6rem 0; padding: 0; display: grid; gap: 0.35rem; }
  .stack li { padding: 0.4rem 0.7rem; display: flex; justify-content: space-between; gap: 0.6rem; align-items: center; }
  .stack li.win { border-left: 4px solid var(--focus); }
  label { display: flex; flex-wrap: wrap; gap: 0.3rem 0.8rem; align-items: center; }
</style>
