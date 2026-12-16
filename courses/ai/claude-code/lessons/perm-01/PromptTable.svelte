<script lang="ts">
  // Which tools ask in Manual mode. The rows come from the permissions page of the documentation.
  const tools = [
    { name: 'Read a file', kind: 'Read-only', ask: 'No, inside the working directory and added directories', keep: 'Not applicable' },
    { name: 'Run a shell command', kind: 'Bash', ask: 'Yes, except a built-in set of read-only commands', keep: 'Saved for this repository and this command' },
    { name: 'Edit a file', kind: 'File modification', ask: 'Yes, except files such as plan and auto memory files', keep: 'Until the session ends' },
    { name: 'Fetch a web page', kind: 'WebFetch', ask: 'Yes, except preapproved documentation domains', keep: 'Saved for this repository and this domain' },
    { name: 'Search the web', kind: 'WebSearch', ask: 'Yes', keep: 'Saved for this repository' },
  ];
  let i = $state(1);
  const t = $derived(tools[i]);
</script>
<div class="board">
  <p class="say">Manual mode. Pick what Claude wants to do:</p>
  <div class="row" role="group" aria-label="Action">
    {#each tools as x, n}<button type="button" aria-pressed={i === n} onclick={() => (i = n)}>{x.name}</button>{/each}
  </div>
  <dl class="paper" aria-live="polite">
    <dt>Tool type</dt><dd>{t.kind}</dd>
    <dt>Asks first?</dt><dd>{t.ask}</dd>
    <dt>&quot;Yes, and don't ask again&quot;</dt><dd>{t.keep}</dd>
  </dl>
</div>
<style>
  dl { display: grid; grid-template-columns: max-content 1fr; gap: 0.3rem 1rem; padding: 0.6rem 0.8rem; margin: 0.6rem 0; }
  dt { font-weight: 600; }
  dd { margin: 0; }
  @media (max-width: 520px) { dl { grid-template-columns: 1fr; } }
</style>
