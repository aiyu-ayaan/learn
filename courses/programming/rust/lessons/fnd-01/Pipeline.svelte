<script lang="ts">
  const stages = [
    { name: 'Source code', say: 'Text that people can read. The processor cannot run it.', body: 'fn add(a: i32, b: i32) -> i32 {\n    a + b\n}' },
    { name: 'Compiler', say: 'rustc reads all of the text, checks it, and translates it. If a check fails, nothing is produced.', body: 'names exist?     yes\ntypes match?     yes\nmemory is safe?  yes' },
    { name: 'Machine code', say: 'Numbers that one kind of processor understands. These four bytes are the real result for add on a 64-bit Intel or AMD processor.', body: '8d 04 37   add the two inputs\nc3         return to the caller' },
    { name: 'Process', say: 'The operating system copies the machine code into memory, adds a stack and a heap, and starts it. A running program is called a process.', body: 'machine code\nstack\nheap' },
  ];
  let at = $state(0);
</script>
<div class="board">
  <ol>
    {#each stages as stage, i}
      <li class:past={i < at}><button type="button" aria-pressed={at === i} onclick={() => (at = i)}>{i + 1}. {stage.name}</button></li>
    {/each}
  </ol>
  <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
  <pre tabindex="0" class="paper">{stages[at].body}</pre>
  <p class="say" aria-live="polite">{stages[at].say}</p>
</div>
<style>
  ol { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 1.75rem; }
  li { position: relative; }
  li:not(:last-child)::after { content: ''; position: absolute; left: 100%; top: 50%; width: 1.75rem; border-top: 2px solid var(--line); }
  li.past::after { border-color: var(--ink); }
  button { width: 100%; height: 100%; }
  pre { padding: 1.25rem; min-height: 7.4rem; font-weight: 500; }
  @media (max-width: 48rem) { ol { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0.6rem; } li::after { display: none; } }
</style>
