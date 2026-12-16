<script lang="ts">
  // Real output from go1.22.2 on unused.go.
  const parts = [
    {
      name: 'File',
      say: 'The path to the file where the compiler found the problem.',
    },
    {
      name: 'Line & column',
      say: 'Line number, then column number. Most editors jump straight here.',
    },
    {
      name: 'Message',
      say: 'What the compiler refused. Unused imports and unused local variables are errors in Go.',
    },
    {
      name: 'Second error',
      say: 'Go reports multiple errors in one pass so you can fix them together.',
    },
  ];
  const message: [string, number?][] = [
    ['# command-line-arguments\n'],
    ['./unused.go', 0],
    [':'],
    ['5:2', 1],
    [': '],
    ['"os" imported and not used', 2],
    ['\n'],
    ['./unused.go:9:2: count declared and not used', 3],
  ];
  let at = $state(0);
</script>

<div class="board">
  <div class="row" role="group" aria-label="Error parts">
    {#each parts as part, i}
      <button type="button" aria-pressed={at === i} onclick={() => (at = i)}>
        {part.name}
      </button>
    {/each}
  </div>
  <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
  <pre tabindex="0">{#each message as [text, part]}{#if part === at}<mark>{text}</mark>{:else}{text}{/if}{/each}</pre>
  <p class="say" aria-live="polite">{parts[at].say}</p>
</div>

<style>
  pre {
    color: var(--soft);
  }
  mark {
    background: var(--paper);
    color: var(--paper-ink);
    box-decoration-break: clone;
    -webkit-box-decoration-break: clone;
  }
</style>
