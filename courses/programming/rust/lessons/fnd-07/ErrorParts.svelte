<script lang="ts">
  // The message is real rustc output, cut into the parts a learner should look at.
  const parts = [
    { name: 'What', say: 'The first line says what is wrong. Read only this line first.' },
    { name: 'Code', say: 'Every common error has a code. Run rustc --explain E0384 for a longer explanation with examples.' },
    { name: 'Where', say: 'File, line and column. Most editors jump there when you press it.' },
    { name: 'Span', say: 'The ^^^ marks point at the exact piece of code that Rust refuses.' },
    { name: 'Cause', say: 'The --- marks point at a related place. Here it is the line that made count unchangeable.' },
    { name: 'Help', say: 'A suggestion, often correct. The + marks show what to add. Read it before you accept it.' },
  ];
  const message: [string, number?][] = [
    ['error'], ['[E0384]', 1], [': '], ['cannot assign twice to immutable variable `count`', 0], ['\n --> '], ['main.rs:3:5', 2],
    ['\n  |\n2 |     let count = 3;\n  |         '], ['----- first assignment to `count`', 4],
    ['\n3 |     count = count + 1;\n  |     '], ['^^^^^^^^^^^^^^^^^ cannot assign twice to immutable variable', 3],
    ['\n  |\n'], ['help: consider making this binding mutable\n  |\n2 |     let mut count = 3;\n  |         +++', 5],
  ];
  let at = $state(0);
</script>
<div class="board">
  <div class="row">{#each parts as part, i}<button type="button" aria-pressed={at === i} onclick={() => (at = i)}>{part.name}</button>{/each}</div>
  <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
  <pre tabindex="0">{#each message as [text, part]}{#if part === at}<mark>{text}</mark>{:else}{text}{/if}{/each}</pre>
  <p class="say" aria-live="polite">{parts[at].say}</p>
</div>
<style>
  pre { color: var(--soft); }
  mark { background: var(--paper); color: var(--paper-ink); box-decoration-break: clone; -webkit-box-decoration-break: clone; }
</style>
