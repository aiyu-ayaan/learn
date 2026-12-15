<script lang="ts">
  // Results from real runs with rustc 1.100.1 on Linux (bash redirection of filter.rs on input "10\nhello\n25\n").
  interface RedirCase {
    label: string;
    cmd: string;
    fd0: string;
    fd1: string;
    fd2: string;
    terminal: string;
    otherTitle?: string;
    otherText?: string;
    say: string;
  }

  const cases: RedirCase[] = [
    {
      label: 'Terminal',
      cmd: './filter < in.txt',
      fd0: 'in.txt',
      fd1: 'terminal',
      fd2: 'terminal',
      terminal: '20\nline 2: not a number: "hello"\n50',
      say: 'Both fd 1 (stdout) and fd 2 (stderr) point at the terminal, so results and errors appear together on screen.',
    },
    {
      label: '> out.txt',
      cmd: './filter < in.txt > out.txt',
      fd0: 'in.txt',
      fd1: 'out.txt',
      fd2: 'terminal',
      terminal: 'line 2: not a number: "hello"',
      otherTitle: 'out.txt',
      otherText: '20\n50',
      say: '> redirects only fd 1 (stdout) into out.txt. fd 2 (stderr) stays wired to the terminal, so the warning never corrupts your data file.',
    },
    {
      label: '2> err.txt',
      cmd: './filter < in.txt 2> err.txt',
      fd0: 'in.txt',
      fd1: 'terminal',
      fd2: 'err.txt',
      terminal: '20\n50',
      otherTitle: 'err.txt',
      otherText: 'line 2: not a number: "hello"',
      say: '2> redirects only fd 2 (stderr) into err.txt. Normal results on fd 1 stay on the terminal.',
    },
    {
      label: '> all.txt 2>&1',
      cmd: './filter < in.txt > all.txt 2>&1',
      fd0: 'in.txt',
      fd1: 'all.txt',
      fd2: 'all.txt (same as fd 1)',
      terminal: '(nothing on terminal)',
      otherTitle: 'all.txt',
      otherText: '20\nline 2: not a number: "hello"\n50',
      say: 'First > all.txt points fd 1 at all.txt, then 2>&1 points fd 2 at the same target as fd 1. Both streams land in one file.',
    },
    {
      label: '| wc -l',
      cmd: './filter < in.txt | wc -l',
      fd0: 'in.txt',
      fd1: 'pipe -> wc -l (fd 0)',
      fd2: 'terminal',
      terminal: 'line 2: not a number: "hello"\n2',
      otherTitle: 'Lines received by wc -l',
      otherText: '20\n50  (2 lines)',
      say: 'A pipe connects fd 1 of filter to fd 0 of wc -l. Because stderr stays on the terminal, wc -l counts 2 valid lines, not 3.',
    },
  ];

  let at = $state(0);
  const now = $derived(cases[at]);
</script>

<div class="board">
  <p>Choose a shell command to see how file descriptors 0, 1 and 2 are wired for <span class="mono">./filter</span>.</p>
  <div class="row" role="group" aria-label="Redirection mode">
    {#each cases as c, i}
      <button type="button" class="mono" aria-pressed={at === i} onclick={() => (at = i)}>{c.label}</button>
    {/each}
  </div>

  <p class="cmd mono">$ {now.cmd}</p>

  <div class="diagram" role="img" aria-label="fd 0 stdin reads from {now.fd0}; fd 1 stdout writes to {now.fd1}; fd 2 stderr writes to {now.fd2}.">
    <div class="box in">
      <span class="tag">fd 0 (stdin)</span>
      <span class="mono">{now.fd0}</span>
    </div>
    <div class="arrow" aria-hidden="true">→</div>
    <div class="box proc">
      <span class="tag">Process</span>
      <span class="mono">./filter</span>
    </div>
    <div class="arrow" aria-hidden="true">→</div>
    <div class="outs">
      <div class="box out1">
        <span class="tag">fd 1 (stdout)</span>
        <span class="mono">{now.fd1}</span>
      </div>
      <div class="box out2">
        <span class="tag">fd 2 (stderr)</span>
        <span class="mono">{now.fd2}</span>
      </div>
    </div>
  </div>

  <div class="outputs" aria-live="polite">
    <div class="pane">
      <span class="tag">Terminal</span>
      <pre>{now.terminal}</pre>
    </div>
    {#if now.otherTitle}
      <div class="pane">
        <span class="tag">{now.otherTitle}</span>
        <pre>{now.otherText}</pre>
      </div>
    {/if}
  </div>

  <p class="say" aria-live="polite">{now.say}</p>
</div>

<style>
  .cmd { color: var(--soft); font-size: 0.95rem; overflow-wrap: anywhere; }
  .diagram { display: grid; grid-template-columns: minmax(0, 1fr) auto minmax(0, 0.9fr) auto minmax(0, 1.3fr); gap: 0.5rem; align-items: center; }
  .outs { display: grid; gap: 0.5rem; min-width: 0; }
  .box { background: var(--panel); border: 1.5px solid var(--line); border-radius: var(--radius-s); padding: 0.6rem 0.75rem; display: grid; gap: 0.15rem; min-width: 0; }
  .box.proc { background: var(--raised); border-color: var(--ink); text-align: center; }
  .box.out1 { border-color: var(--good); }
  .box.out2 { border-color: var(--owner); }
  .arrow { color: var(--soft); font-weight: 700; text-align: center; }
  .tag { font-size: 0.82rem; color: var(--soft); }
  .outputs { display: grid; grid-template-columns: repeat(auto-fit, minmax(12rem, 1fr)); gap: 0.65rem; }
  .pane { background: var(--panel); border: 1px solid var(--line); border-radius: var(--radius-s); padding: 0.65rem 0.8rem; display: grid; gap: 0.3rem; min-width: 0; }
  pre { font-size: 0.9rem; line-height: 1.5; white-space: pre-wrap; overflow-wrap: anywhere; }
  @media (max-width: 48rem) {
    .diagram { grid-template-columns: minmax(0, 1fr); }
    .arrow { transform: rotate(90deg); }
  }
</style>
