<script lang="ts">
  const steps = [
    {
      label: '1. Inspect',
      role: 'Context',
      example: 'Reads src/billing/renewal.ts, tests/renewal.test.ts, and workspace rules.',
      say: 'First, the agent inspects context: files, symbols, workspace rules, and your prompt.',
    },
    {
      label: '2. Plan',
      role: 'Next step',
      example: 'Spots a local-midnight Date call that shifts across daylight saving transitions.',
      say: 'Next, it plans which file to edit or which diagnostic command to run.',
    },
    {
      label: '3. Call tool',
      role: 'Action',
      example: 'Updates the date math to UTC and runs the test command (checked by Hooks and Permissions).',
      say: 'Then it calls a built-in tool or MCP server—bounded by your permissions and hooks.',
    },
    {
      label: '4. Read result',
      role: 'Observe',
      example: 'Sees one edge-case test fail on February 29 leap-year rollover.',
      say: 'It reads real feedback: test output, compiler diagnostics, or browser screenshots.',
    },
    {
      label: '5. Iterate / Finish',
      role: 'Verify',
      example: 'Clamps month-end dates, re-runs tests until they pass, and summarizes the diff.',
      say: 'If a check fails, it loops back to fix it. Once verification passes, it hands back the diff.',
    },
  ];

  const components = [
    { name: 'Built-in tools', detail: 'Files, code search, terminal, browser' },
    { name: 'MCP', detail: 'External tools (.agents/mcp_config.json)' },
    { name: 'Hooks', detail: 'PreToolUse / PostToolUse shell scripts' },
    { name: 'Rules & Permissions', detail: 'Boundaries you set up front' },
  ];

  let at = $state(0);
</script>

<div class="board">
  <div class="row">
    {#each steps as step, i}
      <button type="button" aria-pressed={at === i} onclick={() => (at = i)}>
        {step.label}
      </button>
    {/each}
  </div>

  <div class="loop" aria-label="Five-step agent loop">
    {#each steps as step, i}
      <div class="node" class:active={at === i}>
        <div class="node-head">
          <span class="node-title">{step.label}</span>
          <span class="node-role">{step.role}</span>
        </div>
        <p class="node-ex">{step.example}</p>
      </div>
    {/each}
  </div>

  <div class="components" aria-label="Core components around the agent loop">
    {#each components as comp}
      <div class="comp">
        <div class="comp-name">{comp.name}</div>
        <div class="comp-detail">{comp.detail}</div>
      </div>
    {/each}
  </div>

  <p class="say" aria-live="polite">{steps[at].say}</p>
</div>

<style>
  .loop {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(10.5rem, 1fr));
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
    font-size: 0.95rem;
  }
  .node-role {
    font-size: 0.78rem;
    color: var(--good);
    font-weight: 600;
  }
  .node-ex {
    font-size: 0.84rem;
    color: var(--soft);
    line-height: 1.4;
  }
  .components {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(11rem, 1fr));
    gap: 0.5rem;
  }
  .comp {
    background: var(--panel);
    border: 1px dashed var(--line);
    border-radius: var(--radius-s);
    padding: 0.55rem 0.75rem;
  }
  .comp-name {
    font-weight: 700;
    font-size: 0.85rem;
    color: var(--ink);
  }
  .comp-detail {
    font-size: 0.8rem;
    color: var(--off);
  }
</style>
