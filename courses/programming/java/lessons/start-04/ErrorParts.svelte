<script lang="ts">
  type Mode = 'compile' | 'runtime';
  let mode = $state<Mode>('compile');
  let at = $state(0);

  const compileParts = [
    { name: 'Where', say: 'File name and line number: Main.java, line 3.' },
    { name: 'What', say: 'The compiler error: a String cannot go into an int variable.' },
    { name: 'Caret (^)', say: 'Points to the exact token on the line where javac stopped.' },
  ];
  const compileTokens: [string, number?][] = [
    ['Main.java:3', 0], [': error: '], ['incompatible types: String cannot be converted to int', 1],
    ['\n        int price = "ten";\n                    '], ['^', 2], ['\n1 error'],
  ];

  const runtimeParts = [
    { name: 'Exception', say: 'The exception class and message: ArithmeticException: / by zero.' },
    { name: 'Where it failed', say: 'Top frame of the stack trace: Main.divide at Main.java line 3.' },
    { name: 'Who called it', say: 'Caller frame below it: Main.main at Main.java line 6.' },
  ];
  const runtimeTokens: [string, number?][] = [
    ['Exception in thread "main" '],
    ['java.lang.ArithmeticException: / by zero', 0],
    ['\n\tat '], ['Main.divide(Main.java:3)', 1],
    ['\n\tat '], ['Main.main(Main.java:6)', 2],
  ];

  const parts = $derived(mode === 'compile' ? compileParts : runtimeParts);
  const tokens = $derived(mode === 'compile' ? compileTokens : runtimeTokens);

  function setMode(next: Mode) {
    mode = next;
    at = 0;
  }
</script>

<div class="board">
  <div class="row" role="group" aria-label="Error kind">
    <button type="button" aria-pressed={mode === 'compile'} onclick={() => setMode('compile')}>Compile error</button>
    <button type="button" aria-pressed={mode === 'runtime'} onclick={() => setMode('runtime')}>Stack trace</button>
  </div>
  <div class="row" role="group" aria-label="Error parts">
    {#each parts as part, i}
      <button type="button" aria-pressed={at === i} onclick={() => (at = i)}>{part.name}</button>
    {/each}
  </div>
  <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
  <pre tabindex="0">{#each tokens as [text, part]}{#if part === at}<mark>{text}</mark>{:else}{text}{/if}{/each}</pre>
  <p class="say" aria-live="polite">{parts[at].say}</p>
</div>

<style>
  pre { color: var(--soft); min-height: 7em; white-space: pre-wrap; overflow-wrap: anywhere; }
  mark { background: var(--paper); color: var(--paper-ink); box-decoration-break: clone; -webkit-box-decoration-break: clone; }
</style>
