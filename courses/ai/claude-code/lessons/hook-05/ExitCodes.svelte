<script lang="ts">
  // What an exit code does. PreToolUse and PostToolUse rows were run with Claude Code 2.1.348; the other rows come from the "Exit code 2 behavior per event" table of the hooks reference.
  const events = ['PreToolUse', 'PostToolUse', 'Stop', 'SessionStart'] as const;
  type E = (typeof events)[number];
  const codes = [0, 1, 2] as const;
  let ev = $state<E>('PreToolUse');
  let code = $state<0 | 1 | 2>(2);

  const table: Record<E, Record<number, { action: string; claude: string }>> = {
    PreToolUse: {
      0: { action: 'The tool runs.', claude: 'Nothing. Claude never sees stderr from a hook that exits 0.' },
      1: { action: 'The tool runs. Claude Code shows a hook failed notice.', claude: 'Nothing. In the run, Claude received the file and did not know the hook failed.' },
      2: { action: 'The tool call is blocked.', claude: 'Your stderr, as the tool error: "PreToolUse:Read hook error: [...]: Blocked: reading calc.py is not allowed".' },
    },
    PostToolUse: {
      0: { action: 'Nothing changes. The tool had already run.', claude: 'Nothing.' },
      1: { action: 'Nothing changes. A non-blocking error.', claude: 'Nothing.' },
      2: { action: 'The tool already ran, so its effect stays.', claude: 'Your stderr. In the run, Claude reported the failed check by name.' },
    },
    Stop: {
      0: { action: 'Claude stops.', claude: 'Nothing.' },
      1: { action: 'Claude stops. A non-blocking error.', claude: 'Nothing.' },
      2: { action: 'Claude does not stop. The turn continues.', claude: 'Your stderr, as the reason to keep working.' },
    },
    SessionStart: {
      0: { action: 'The session starts. Plain stdout is added as context.', claude: 'Your stdout, not stderr.' },
      1: { action: 'The session starts.', claude: 'Nothing.' },
      2: { action: 'The session still starts. SessionStart cannot block.', claude: 'Nothing. Your stderr is shown to you only.' },
    },
  };
  const r = $derived(table[ev][code]);
</script>
<div class="board">
  <p class="say">Event:</p>
  <div class="row" role="group" aria-label="Event">
    {#each events as e}<button type="button" aria-pressed={ev === e} onclick={() => (ev = e)}>{e}</button>{/each}
  </div>
  <p class="say">Your script exits with code:</p>
  <div class="row" role="group" aria-label="Exit code">
    {#each codes as c}<button type="button" aria-pressed={code === c} onclick={() => (code = c)}>{c}</button>{/each}
  </div>
  <div class="paper out" aria-live="polite">
    <p><strong>What happens:</strong> {r.action}</p>
    <p><strong>What Claude sees:</strong> {r.claude}</p>
  </div>
  <p class="say">Any code other than 0 and 2 behaves like 1.</p>
</div>
<style>
  .out { padding: 0.5rem 0.8rem; margin: 0.6rem 0; border-left: 4px solid var(--focus); }
  .out p { margin: 0.25rem 0; }
</style>
