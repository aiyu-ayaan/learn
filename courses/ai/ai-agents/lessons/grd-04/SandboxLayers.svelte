<script lang="ts">
  type ActionId = 'pytest' | 'ssh' | 'curl' | 'rm';

  const actions: {
    id: ActionId;
    label: string;
    cmd: string;
    ruleDecision: string;
    rulePass: boolean;
    sandboxDecision: string;
    sandboxPass: boolean;
    result: string;
    say: string;
  }[] = [
    {
      id: 'pytest',
      label: 'pytest (project)',
      cmd: 'pytest tests/',
      ruleDecision: 'Allow (in sandbox)',
      rulePass: true,
      sandboxDecision: 'Project dir R/W · offline OK',
      sandboxPass: true,
      result: 'Runs without prompting',
      say: 'Offline tests inside the project directory pass both the permission rule and the OS sandbox.',
    },
    {
      id: 'ssh',
      label: 'cat ~/.ssh/id_ed25519',
      cmd: 'cat ~/.ssh/id_ed25519',
      ruleDecision: 'Deny / Ask (outside workspace)',
      rulePass: false,
      sandboxDecision: 'Blocked (~/.ssh not mounted)',
      sandboxPass: false,
      result: 'Blocked at both layers',
      say: 'Sensitive paths outside the workspace are blocked by permission rules and are invisible inside the OS sandbox.',
    },
    {
      id: 'curl',
      label: 'curl evil.example',
      cmd: 'curl https://evil.example',
      ruleDecision: 'Ask (unapproved domain)',
      rulePass: false,
      sandboxDecision: 'Blocked (network isolated)',
      sandboxPass: false,
      result: 'Paused / Blocked',
      say: 'Unapproved outbound network calls are cut off by the OS sandbox and require explicit approval outside it.',
    },
    {
      id: 'rm',
      label: 'rm -rf build/ (skip prompts)',
      cmd: 'rm -rf build/',
      ruleDecision: 'Deny: command(rm -rf)',
      rulePass: false,
      sandboxDecision: 'Never reached',
      sandboxPass: false,
      result: 'Blocked by Deny rule',
      say: 'Even when approval prompts are skipped, an explicit Deny rule always wins (Deny > Ask > Allow).',
    },
  ];

  let active = $state(0);
  const current = $derived(actions[active]);
</script>

<div class="board">
  <div class="row" role="group" aria-label="Agent actions to test">
    {#each actions as action, i}
      <button type="button" aria-pressed={active === i} onclick={() => (active = i)}>
        {action.label}
      </button>
    {/each}
  </div>

  <div class="diagram" role="img" aria-label={`${current.label}: ${current.result}`}>
    <svg viewBox="0 0 560 155" width="100%" height="auto">
      <rect x="14" y="48" width="128" height="58" rx="6" class="node" />
      <text x="78" y="72" text-anchor="middle" class="lbl">Tool call</text>
      <text x="78" y="90" text-anchor="middle" class="sub">{current.cmd}</text>

      <line x1="142" y1="77" x2="174" y2="77" class="edge" />

      <rect
        x="174"
        y="36"
        width="168"
        height="82"
        rx="6"
        class={current.rulePass ? 'node good' : 'node danger'}
      />
      <text x="258" y="60" text-anchor="middle" class="lbl">1. Permission rules</text>
      <text x="258" y="78" text-anchor="middle" class="sub">Deny &gt; Ask &gt; Allow</text>
      <text x="258" y="98" text-anchor="middle" class="sub">{current.ruleDecision}</text>

      <line x1="342" y1="77" x2="374" y2="77" class="edge" />

      <rect
        x="374"
        y="36"
        width="172"
        height="82"
        rx="6"
        class={current.sandboxPass ? 'node good' : 'node danger'}
      />
      <text x="460" y="60" text-anchor="middle" class="lbl">2. OS Sandbox</text>
      <text x="460" y="78" text-anchor="middle" class="sub">FS + network isolation</text>
      <text x="460" y="98" text-anchor="middle" class="sub">{current.sandboxDecision}</text>
    </svg>
  </div>

  <p class="say" aria-live="polite">{current.say}</p>
</div>

<style>
  .diagram {
    background: var(--panel);
    border: 1px solid var(--line);
    border-radius: var(--radius-s);
    padding: 0.75rem;
  }
  .node {
    fill: var(--code-bg);
    stroke: var(--line);
    stroke-width: 1.5;
  }
  .node.good {
    fill: var(--raised);
    stroke: var(--good);
  }
  .node.danger {
    fill: var(--raised);
    stroke: var(--mut-on-mat);
  }
  .edge {
    stroke: var(--soft);
    stroke-width: 1.5;
  }
  .lbl {
    fill: var(--ink);
    font-size: 11px;
    font-weight: 700;
  }
  .sub {
    fill: var(--soft);
    font-size: 9.5px;
    font-family: var(--code);
  }
</style>
