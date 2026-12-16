<script lang="ts">
  // The six steps the docs list for "fix the failing tests", placed in the three phases of the agentic loop.
  const phases = ['Gather context', 'Take action', 'Verify results'];
  const steps = [
    { say: 'Run the test suite to see what is failing', tool: 'Execution', phase: 0 },
    { say: 'Read the error output', tool: 'Execution', phase: 0 },
    { say: 'Search for the relevant source files', tool: 'Search', phase: 0 },
    { say: 'Read those files to understand the code', tool: 'File operations', phase: 0 },
    { say: 'Edit the files to fix the issue', tool: 'File operations', phase: 1 },
    { say: 'Run the tests again to verify', tool: 'Execution', phase: 2 },
  ];
  let at = $state(0);
  const now = $derived(steps[at]);
</script>
<div class="board">
  <p class="say">You say: <b>fix the failing tests</b>. Click a step.</p>
  <ol class="steps" aria-label="Steps Claude may take">
    {#each steps as s, i}<li><button type="button" aria-pressed={at === i} onclick={() => (at = i)}><span class="n">{i + 1}</span>{s.say}</button></li>{/each}
  </ol>
  <div class="row phases" aria-hidden="true">
    {#each phases as p, i}<span class="paper phase" class:on={now.phase === i}>{p}</span>{/each}
  </div>
  <p class="say" aria-live="polite">Step {at + 1} is in the phase <b>{phases[now.phase]}</b>. Tool category: <b>{now.tool}</b>. The result feeds the next step.</p>
</div>
<style>
  .steps { list-style: none; margin: 0; padding: 0; display: grid; gap: 0.35rem; }
  .steps button { width: 100%; text-align: left; display: flex; gap: 0.7rem; }
  .n { font-weight: 800; min-width: 1rem; }
  .phase { padding: 0.4rem 0.8rem; font-weight: 700; opacity: 0.45; } .phase.on { opacity: 1; outline: 3px solid var(--focus); }
</style>
