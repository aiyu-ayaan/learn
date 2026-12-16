<script lang="ts">
  // What each permission mode does with four actions. Source: permissions and permission-modes pages of the documentation.
  const modes = ['default', 'acceptEdits', 'plan', 'auto', 'dontAsk', 'bypassPermissions'];
  const actions = ['Read a file in the project', 'Edit a file', 'Run npm test', 'Run mkdir build'];
  const table: string[][] = [
    ['runs', 'runs', 'runs', 'runs', 'runs', 'runs'],
    ['asks', 'runs', 'blocked until you approve the plan', 'runs, no routine prompt', 'denied', 'runs'],
    ['asks', 'asks', 'asks, or the classifier reviews it', 'the classifier reviews it first', 'denied', 'runs'],
    ['asks', 'runs (a common filesystem command)', 'asks, or the classifier reviews it', 'the classifier reviews it first', 'denied', 'runs'],
  ];
  let m = $state(0);
  let a = $state(1);
</script>
<div class="board">
  <p class="say">Permission mode:</p>
  <div class="row" role="group" aria-label="Mode">
    {#each modes as x, i}<button type="button" aria-pressed={m === i} onclick={() => (m = i)}>{x}</button>{/each}
  </div>
  <p class="say">Claude wants to:</p>
  <div class="row" role="group" aria-label="Action">
    {#each actions as x, i}<button type="button" aria-pressed={a === i} onclick={() => (a = i)}>{x}</button>{/each}
  </div>
  <p class="paper say" aria-live="polite"><strong>{modes[m]}</strong>: &quot;{actions[a]}&quot; {table[a][m]}.</p>
</div>
