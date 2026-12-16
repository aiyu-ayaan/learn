<script lang="ts">
  const events = [
    {
      name: 'SessionStart',
      when: 'Once at session start',
      matcher: 'Ignored',
      use: 'Inject initial environment context via injectSteps before the first model call.',
      say: 'SessionStart fires once when a new conversation begins, before the first model invocation. Matchers are ignored.',
    },
    {
      name: 'PreInvocation',
      when: 'Before each model call',
      matcher: 'Ignored',
      use: 'Inject systemMessage steps or set terminationBehavior to "terminate" to block a prompt.',
      say: 'PreInvocation fires before every model call. It can inject steps or terminate the turn before the model runs.',
    },
    {
      name: 'PostInvocation',
      when: 'After each model call',
      matcher: 'Ignored',
      use: 'Inspect invocation progress and inject steps or force_continue / terminate the loop.',
      say: 'PostInvocation fires immediately after each model invocation completes, before tool execution or loop exit.',
    },
    {
      name: 'PreToolUse',
      when: 'Before a tool runs',
      matcher: 'Tool name regex',
      use: 'Return decision ("allow", "deny", "ask", etc.) or overwrite toolCall.args.',
      say: 'PreToolUse fires before a matching tool executes. It can allow, ask, deny, or rewrite top-level tool arguments.',
    },
    {
      name: 'PostToolUse',
      when: 'After a tool finishes',
      matcher: 'Tool name regex',
      use: 'Run formatters or return overwriteResult to redact secrets from tool output.',
      say: 'PostToolUse fires after a matching tool finishes. It receives result and error, and can replace the output with overwriteResult.',
    },
    {
      name: 'Stop',
      when: 'When the loop exits',
      matcher: 'Ignored',
      use: 'Return decision: "continue" with a reason to re-enter the execution loop.',
      say: 'Stop fires when the execution loop terminates. It can return decision: "continue" to keep the agent working.',
    },
  ] as const;

  let at = $state(0);
  const current = $derived(events[at]);
</script>

<div class="board">
  <div class="row" role="group" aria-label="Hook lifecycle events">
    {#each events as ev, i}
      <button type="button" aria-pressed={at === i} onclick={() => (at = i)}>
        {ev.name}
      </button>
    {/each}
  </div>

  <div class="diagram" aria-label="Antigravity hook lifecycle diagram">
    <div class="stage">
      <div class="stage-label">Session</div>
      <div class="hook-card" class:active={at === 0}>
        <span class="hook-name">SessionStart</span>
        <span class="hook-meta">Once</span>
      </div>
    </div>

    <div class="arrow" aria-hidden="true">→</div>

    <div class="stage loop-box">
      <div class="stage-label">Agent loop (repeats per turn)</div>
      <div class="loop-grid">
        <div class="hook-card" class:active={at === 1}>
          <span class="hook-name">PreInvocation</span>
          <span class="hook-meta">Before model</span>
        </div>
        <div class="core-box">Model call</div>
        <div class="hook-card" class:active={at === 2}>
          <span class="hook-name">PostInvocation</span>
          <span class="hook-meta">After model</span>
        </div>
        <div class="hook-card" class:active={at === 3}>
          <span class="hook-name">PreToolUse</span>
          <span class="hook-meta">Matcher</span>
        </div>
        <div class="core-box">Tool runs</div>
        <div class="hook-card" class:active={at === 4}>
          <span class="hook-name">PostToolUse</span>
          <span class="hook-meta">Matcher</span>
        </div>
      </div>
    </div>

    <div class="arrow" aria-hidden="true">→</div>

    <div class="stage">
      <div class="stage-label">Exit</div>
      <div class="hook-card" class:active={at === 5}>
        <span class="hook-name">Stop</span>
        <span class="hook-meta">Can continue</span>
      </div>
    </div>
  </div>

  <div class="detail" aria-label="Selected hook details">
    <div><strong>When:</strong> {current.when}</div>
    <div><strong>Matcher:</strong> {current.matcher}</div>
    <div><strong>Action:</strong> {current.use}</div>
  </div>

  <p class="say" aria-live="polite">{current.say}</p>
</div>

<style>
  .diagram {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.6rem;
  }
  .stage {
    background: var(--panel);
    border: 1px solid var(--line);
    border-radius: var(--radius-s);
    padding: 0.65rem;
    display: grid;
    gap: 0.45rem;
  }
  .loop-box {
    flex: 1 1 18rem;
  }
  .stage-label {
    font-size: 0.78rem;
    font-weight: 700;
    color: var(--soft);
  }
  .loop-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(7.8rem, 1fr));
    gap: 0.45rem;
    align-items: stretch;
  }
  .hook-card,
  .core-box {
    background: var(--panel);
    border: 1.5px solid var(--line);
    border-radius: var(--radius-s);
    padding: 0.45rem 0.55rem;
    display: grid;
    gap: 0.15rem;
    align-content: center;
  }
  .core-box {
    border-style: dashed;
    color: var(--soft);
    font-size: 0.82rem;
    font-weight: 600;
    text-align: center;
  }
  .hook-card.active {
    background: var(--raised);
    border-color: var(--ink);
  }
  .hook-name {
    font-family: var(--code);
    font-size: 0.8rem;
    font-weight: 700;
    color: var(--ink);
    overflow-wrap: anywhere;
  }
  .hook-meta {
    font-size: 0.74rem;
    color: var(--soft);
  }
  .arrow {
    color: var(--soft);
    font-weight: 700;
    font-size: 1rem;
  }
  .detail {
    background: var(--panel);
    border: 1px solid var(--line);
    border-radius: var(--radius-s);
    padding: 0.65rem 0.85rem;
    display: grid;
    gap: 0.25rem;
    font-size: 0.88rem;
    color: var(--soft);
  }
  .detail strong {
    color: var(--ink);
  }
  @media (max-width: 600px) {
    .arrow {
      display: none;
    }
  }
</style>
