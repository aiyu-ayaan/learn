<script lang="ts">
  // Each piece of the program, in order. Pieces without an explanation are layout.
  const parts: { text: string; name?: string; say?: string }[] = [
    { text: 'fn', name: 'Function', say: 'fn starts a function: a named piece of code.' },
    { text: ' ' },
    { text: 'main', name: 'The name main', say: 'main is special. The program starts here, whatever else is in the file.' },
    { text: '()', name: 'Parameters', say: 'Inputs of the function go between these brackets. main takes none.' },
    { text: ' ' },
    { text: '{', name: 'Body', say: 'The body goes from { to the matching }. It holds the work to do.' },
    { text: '\n    ' },
    { text: 'println!', name: 'Macro', say: 'println! prints a line. The ! says that it is a macro: code that writes code before compiling.' },
    { text: '(' },
    { text: '"Hello, world!"', name: 'Text', say: 'Text stands between double quotes. Code calls this a string literal.' },
    { text: ')' },
    { text: ';', name: 'Semicolon', say: 'A semicolon ends the statement. The next one can follow.' },
    { text: '\n' },
    { text: '}', name: 'End of the body', say: 'main is finished here, so the program ends.' },
  ];
  const named = parts.flatMap((p, i) => (p.name ? [i] : []));
  let at = $state(named[0]);
</script>
<div class="board">
  <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
  <pre tabindex="0">{#each parts as part, i}{#if i === at}<mark>{part.text}</mark>{:else}{part.text}{/if}{/each}</pre>
  <div class="row">
    {#each named as i}<button type="button" aria-pressed={at === i} onclick={() => (at = i)}>{parts[i].name}</button>{/each}
  </div>
  <p class="say" aria-live="polite">{parts[at].say}</p>
</div>
<style>
  pre { font-size: clamp(1rem, 3.6vw, 1.35rem); }
  mark { background: var(--ink); color: var(--page); }
</style>
