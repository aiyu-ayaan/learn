<script lang="ts">
  // Results from real runs with rustc 1.100.1 (edition 2024).
  // Shows how parent and child processes connect stdin, stdout and stderr in four modes.
  type Pipe = {
    stream: 'stdin' | 'stdout' | 'stderr';
    dir: 'to-child' | 'to-parent' | 'terminal' | 'null';
    mode: string;
    detail: string;
  };
  type Mode = {
    name: string;
    call: string;
    pipes: Pipe[];
    result: string;
    say: string;
  };

  const modes: Mode[] = [
    {
      name: 'status()',
      call: 'Command::new("echo").arg("hello from child").status()?',
      pipes: [
        { stream: 'stdin', dir: 'terminal', mode: 'inherit', detail: 'shared with parent terminal' },
        { stream: 'stdout', dir: 'terminal', mode: 'inherit', detail: 'prints straight to terminal' },
        { stream: 'stderr', dir: 'terminal', mode: 'inherit', detail: 'prints straight to terminal' },
      ],
      result: 'hello from child\nparent saw: exit status: 0',
      say: 'By default, status() inherits all three streams from the parent and waits for the child to exit. The parent receives only the ExitStatus, not the bytes printed.',
    },
    {
      name: 'output()',
      call: 'Command::new("echo").arg("hello from child").output()?',
      pipes: [
        { stream: 'stdin', dir: 'null', mode: 'null', detail: 'no input (EOF at once)' },
        { stream: 'stdout', dir: 'to-parent', mode: 'piped', detail: 'captured into Vec<u8>' },
        { stream: 'stderr', dir: 'to-parent', mode: 'piped', detail: 'captured into Vec<u8>' },
      ],
      result: 'status: exit status: 0\nstdout: "hello from child\\n"\nstderr: ""',
      say: 'output() sets stdin to null, pipes stdout and stderr back to the parent, and waits. You get an Output struct holding status, stdout and stderr.',
    },
    {
      name: 'spawn() + pipes',
      call: 'Command::new("sort").stdin(Stdio::piped()).stdout(Stdio::piped()).spawn()?',
      pipes: [
        { stream: 'stdin', dir: 'to-child', mode: 'piped', detail: 'parent writes "pear\\napple\\nfig\\n", then drops' },
        { stream: 'stdout', dir: 'to-parent', mode: 'piped', detail: 'wait_with_output() reads sorted lines' },
        { stream: 'stderr', dir: 'terminal', mode: 'inherit', detail: 'stays on parent terminal' },
      ],
      result: 'status: exit status: 0\napple\nfig\npear',
      say: 'spawn() returns a Child handle at once, before the child finishes. The parent writes to child.stdin, drops it so sort sees EOF, and calls wait_with_output() to collect stdout.',
    },
    {
      name: 'Stdio::null()',
      call: 'Command::new("sh").args(["-c", "echo quiet >&2; exit 0"]).stderr(Stdio::null()).status()?',
      pipes: [
        { stream: 'stdin', dir: 'terminal', mode: 'inherit', detail: 'shared with parent terminal' },
        { stream: 'stdout', dir: 'terminal', mode: 'inherit', detail: 'shared with parent terminal' },
        { stream: 'stderr', dir: 'null', mode: 'null', detail: 'discarded (nothing printed)' },
      ],
      result: 'status: exit status: 0',
      say: 'Stdio::null() discards a stream instead of showing it or buffering it. Here the child wrote "quiet" to stderr, and nothing reached the terminal.',
    },
  ];

  let at = $state(0);
  const now = $derived(modes[at]);
  const arrow = (dir: Pipe['dir']) =>
    dir === 'to-child' ? 'parent  ──►  child'
    : dir === 'to-parent' ? 'parent  ◄──  child'
    : dir === 'terminal' ? 'terminal  ◄─►  child'
    : 'discarded (/dev/null)';
</script>

<div class="board">
  <p>Choose how the parent starts the child, and see how the three streams connect.</p>
  <div class="row" role="group" aria-label="Child process mode">
    {#each modes as m, i}
      <button type="button" class="mono" aria-pressed={at === i} onclick={() => (at = i)}>{m.name}</button>
    {/each}
  </div>

  <pre class="call">{now.call}</pre>

  <div class="diagram" role="region" aria-label="Parent and child stream wiring" aria-live="polite">
    <div class="proc">
      <b>Parent</b>
      <span>your Rust program</span>
    </div>

    <ul class="pipes">
      {#each now.pipes as p}
        <li class:wired={p.dir === 'to-child' || p.dir === 'to-parent'} class:muted={p.dir === 'null'}>
          <span class="mono name">{p.stream}</span>
          <span class="mono tag">{p.mode}</span>
          <span class="mono flow">{arrow(p.dir)}</span>
          <span class="detail">{p.detail}</span>
        </li>
      {/each}
    </ul>

    <div class="proc">
      <b>Child</b>
      <span>external program</span>
    </div>
  </div>

  <div class="out">
    <p class="label">Observed output</p>
    <pre>{now.result}</pre>
  </div>

  <p class="say" aria-live="polite">{now.say}</p>
</div>

<style>
  .call { padding: 0.75rem 0.9rem; background: var(--panel); border-radius: var(--radius-s); white-space: pre-wrap; overflow-wrap: anywhere; font-size: 0.92rem; }
  .diagram { display: grid; grid-template-columns: minmax(0, 9rem) minmax(0, 1fr) minmax(0, 9rem); gap: 0.75rem; align-items: stretch; }
  .proc { background: var(--panel); border: 1.5px solid var(--line); border-radius: var(--radius-s); padding: 0.75rem; display: flex; flex-direction: column; justify-content: center; gap: 0.25rem; }
  .proc span { color: var(--soft); font-size: 0.9rem; }
  .pipes { list-style: none; margin: 0; padding: 0; display: grid; gap: 0.5rem; }
  .pipes li { margin: 0 !important; background: var(--raised); border: 1.5px solid var(--line); border-left: 4px solid var(--line); border-radius: var(--radius-s); padding: 0.5rem 0.75rem; display: grid; grid-template-columns: auto 1fr; gap: 0.15rem 0.75rem; align-items: baseline; }
  .pipes li.wired { border-left-color: var(--good); }
  .pipes li.muted { opacity: 0.72; }
  .name { font-weight: 700; }
  .tag { justify-self: end; color: var(--soft); font-size: 0.85rem; }
  .flow { grid-column: 1 / -1; color: var(--good); font-size: 0.9rem; }
  .pipes li:not(.wired) .flow { color: var(--soft); }
  .detail { grid-column: 1 / -1; color: var(--soft); font-size: 0.9rem; }
  .out { border-top: 1px solid var(--line); padding-top: 0.9rem; }
  .label { color: var(--soft); margin-bottom: 0.35rem; font-size: 0.95rem; }
  .out pre { white-space: pre-wrap; overflow-wrap: anywhere; }
  @media (max-width: 46rem) {
    .diagram { grid-template-columns: minmax(0, 1fr); }
    .proc { flex-direction: row; justify-content: space-between; align-items: baseline; }
  }
</style>
