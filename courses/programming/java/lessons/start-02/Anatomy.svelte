<script lang="ts">
  const parts = [
    {
      name: 'public class Main',
      say: 'Every Java file holds at least one class. For a public class, the file name must match: Main.java.',
    },
    {
      name: 'public static void main(String[] args)',
      say: 'The starting point. The JVM looks for this exact signature: public, static, void, and a String[] parameter.',
    },
    {
      name: 'System.out.println(...)',
      say: 'Sends a line of text to standard output and moves to a new line.',
    },
    {
      name: '; and { }',
      say: 'Braces { } group the class and method bodies. A semicolon ; ends each statement.',
    },
  ];
  const tokens: [string, number?][] = [
    ['public class Main', 0], [' ', undefined], ['{', 3], ['\n    '],
    ['public static void main(String[] args)', 1], [' ', undefined], ['{', 3], ['\n        '],
    ['System.out.println', 2], ['("Hello, world!")'], [';', 3], ['\n    '],
    ['}', 3], ['\n'], ['}', 3],
  ];
  let at = $state(0);
</script>

<div class="board">
  <div class="row" role="group" aria-label="Program parts">
    {#each parts as part, i}
      <button type="button" class="mono" aria-pressed={at === i} onclick={() => (at = i)}>{part.name}</button>
    {/each}
  </div>
  <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
  <pre tabindex="0">{#each tokens as [text, part]}{#if part === at}<mark>{text}</mark>{:else}{text}{/if}{/each}</pre>
  <p class="say" aria-live="polite">{parts[at].say}</p>
</div>

<style>
  pre { color: var(--soft); }
  mark { background: var(--paper); color: var(--paper-ink); box-decoration-break: clone; -webkit-box-decoration-break: clone; }
</style>
