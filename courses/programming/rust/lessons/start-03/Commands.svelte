<script lang="ts">
  const start = ['Cargo.toml', 'src/main.rs', '.gitignore'];
  // Output of cargo 1.100.1. Paths and times are left out.
  const commands = [
    { run: 'cargo new hello', files: start, out: 'Creating binary (application) `hello` package', say: 'Makes a folder with a program that works, a settings file, and a Git repository.' },
    { run: 'cargo check', files: [...start, 'Cargo.lock', 'target/'], out: 'Checking hello v0.1.0\nFinished `dev` profile [unoptimized + debuginfo]', say: 'Looks for errors, but makes no program. It is the quickest answer, so use it while you write.' },
    { run: 'cargo build', files: [...start, 'Cargo.lock', 'target/debug/hello'], out: 'Compiling hello v0.1.0\nFinished `dev` profile [unoptimized + debuginfo]', say: 'Makes the program. Debug builds compile quickly and run slowly.' },
    { run: 'cargo run', files: [...start, 'Cargo.lock', 'target/debug/hello'], out: 'Finished `dev` profile [unoptimized + debuginfo]\nRunning `target/debug/hello`\nHello, world!', say: 'Builds if something changed, then starts the program. Nothing changed here, so there is no Compiling line.' },
    { run: 'cargo build --release', files: [...start, 'Cargo.lock', 'target/debug/hello', 'target/release/hello'], out: 'Compiling hello v0.1.0\nFinished `release` profile [optimized]', say: 'Makes the program for other people. It compiles longer and runs faster.' },
  ];
  let at = $state(0);
  const added = $derived(commands[at].files.filter((f) => at === 0 || !commands[at - 1].files.includes(f)));
</script>
<div class="board">
  <div class="row">
    {#each commands as c, i}<button type="button" class="mono" aria-pressed={at === i} onclick={() => (at = i)}>{c.run}</button>{/each}
  </div>
  <div class="two" aria-live="polite">
    <div>
      <p>Files in <code>hello</code></p>
      <ul>{#each commands[at].files as f}<li class="mono" class:added={added.includes(f)}>{f}{#if added.includes(f)}<span>&nbsp; new</span>{/if}</li>{/each}</ul>
    </div>
    <div>
      <p>Output</p>
      <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
      <pre tabindex="0">{commands[at].out}</pre>
    </div>
  </div>
  <p class="say">{commands[at].say}</p>
</div>
<style>
  .two { display: grid; grid-template-columns: minmax(0, 2fr) minmax(0, 3fr); gap: 1.5rem; min-height: 11rem; }
  ul { list-style: none; margin: 0.5rem 0 0; padding: 0; }
  li { color: var(--soft); margin: 0 !important; line-height: 1.8; overflow-wrap: anywhere; }
  .added { color: var(--ink); font-weight: 700; } li span { color: var(--good); font-weight: 400; }
  pre { margin-top: 0.5rem; white-space: pre-wrap; }
  @media (max-width: 48rem) { .two { grid-template-columns: minmax(0, 1fr); } }
</style>
