<script lang="ts">
  const steps = [
    {
      id: 'read',
      title: '1. Read context',
      phase: 'Gather',
      detail: 'Reads math.test.js and math.js to see what the test expects.',
      say: 'First, the agent reads files and workspace rules so it does not guess.',
    },
    {
      id: 'decide',
      title: '2. Decide next step',
      phase: 'Plan',
      detail: 'Sees that add(a, b) returns a - b instead of a + b, or chooses to run the tests first.',
      say: 'Next, the model chooses which file to edit or which command to run.',
    },
    {
      id: 'tool',
      title: '3. Call a tool',
      phase: 'Act',
      detail: 'Runs node --test math.test.js, or writes the fix to math.js.',
      say: 'Then the agent calls a tool: file read/edit, search, shell command, or web fetch.',
    },
    {
      id: 'result',
      title: '4. Read the result',
      phase: 'Verify',
      detail: 'Checks the exit code and output. If a test fails, it loops back to step 2.',
      say: 'The tool output feeds back into the model. Failing checks send it around the loop again.',
    },
  ];

  const toolGroups = [
    { name: 'Files', detail: 'Read, create, and edit files' },
    { name: 'Search', detail: 'Find files by name or text' },
    { name: 'Execution', detail: 'Run tests, builds, and git' },
    { name: 'Web', detail: 'Fetch docs and search errors' },
  ];

  let at = $state(0);
</script>

<div class="board">
  <div class="row">
    {#each steps as step, i}
      <button type="button" aria-pressed={at === i} onclick={() => (at = i)}>
        {step.title}
      </button>
    {/each}
  </div>

  <div class="loop" aria-label="Four-step agent loop">
    {#each steps as step, i}
      <div class="node" class:active={at === i}>
        <div class="node-head">
          <span class="node-title">{step.title}</span>
          <span class="node-phase">{step.phase}</span>
        </div>
        <p class="node-detail">{step.detail}</p>
      </div>
    {/each}
  </div>

  <div class="loop-back" aria-hidden="true">
    <span>Result feeds back to step 2 until checks pass or you stop the run</span>
  </div>

  <div class="tools" aria-label="Tool categories">
    {#each toolGroups as group}
      <div class="tool">
        <div class="tool-name">{group.name}</div>
        <div class="tool-detail">{group.detail}</div>
      </div>
    {/each}
  </div>

  <p class="say" aria-live="polite">{steps[at].say}</p>
</div>

<style>
  .loop {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(11rem, 1fr));
    gap: 0.6rem;
  }
  .node {
    background: var(--panel);
    border: 1.5px solid var(--line);
    border-radius: var(--radius-s);
    padding: 0.75rem 0.85rem;
    display: grid;
    gap: 0.35rem;
    align-content: start;
  }
  .node.active {
    border-color: var(--ink);
    background: var(--raised);
  }
  .node-head {
    display: flex;
    justify-content: space-between;
    gap: 0.4rem;
    align-items: baseline;
  }
  .node-title {
    font-weight: 700;
    color: var(--ink);
    font-size: 0.94rem;
  }
  .node-phase {
    font-size: 0.78rem;
    color: var(--good);
    font-weight: 600;
  }
  .node-detail {
    font-size: 0.85rem;
    color: var(--soft);
    line-height: 1.45;
    margin: 0;
  }
  .loop-back {
    background: var(--panel);
    border: 1px dashed var(--line);
    border-radius: var(--radius-s);
    padding: 0.45rem 0.75rem;
    font-size: 0.83rem;
    color: var(--soft);
    text-align: center;
  }
  .tools {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(9.5rem, 1fr));
    gap: 0.5rem;
  }
  .tool {
    background: var(--panel);
    border: 1px solid var(--line);
    border-radius: var(--radius-s);
    padding: 0.55rem 0.75rem;
  }
  .tool-name {
    font-weight: 700;
    font-size: 0.86rem;
    color: var(--ink);
  }
  .tool-detail {
    font-size: 0.8rem;
    color: var(--off);
  }
</style>
