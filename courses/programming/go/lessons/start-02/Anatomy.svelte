<script lang="ts">
  const parts = [
    {
      name: 'package main',
      say: 'Every Go file starts with a package clause. package main marks an executable program.',
    },
    {
      name: 'import "fmt"',
      say: 'Brings in the fmt package from the standard library so you can print text.',
    },
    {
      name: 'func main()',
      say: 'The entry point. When the program starts, Go calls main() with no arguments.',
    },
    {
      name: 'fmt.Println',
      say: 'Calls Println from package fmt. Capital P means Println is exported from fmt.',
    },
  ];
  const lines: [string, number?][] = [
    ['package main', 0],
    ['\n\n'],
    ['import "fmt"', 1],
    ['\n\n'],
    ['func main()', 2],
    [' {\n\t'],
    ['fmt.Println', 3],
    ['("Hello, world!")\n}'],
  ];
  let at = $state(0);
</script>

<div class="board">
  <div class="row" role="group" aria-label="Program parts">
    {#each parts as part, i}
      <button type="button" class="mono" aria-pressed={at === i} onclick={() => (at = i)}>
        {part.name}
      </button>
    {/each}
  </div>
  <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
  <pre tabindex="0">{#each lines as [text, part]}{#if part === at}<mark>{text}</mark>{:else}{text}{/if}{/each}</pre>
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
