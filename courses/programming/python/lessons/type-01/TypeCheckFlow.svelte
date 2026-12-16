<script lang="ts">
  interface Stage {
    name: string;
    tool: string;
    input: string;
    checks: string;
    output: string;
    say: string;
  }

  const stages: Stage[] = [
    {
      name: 'Annotated + python3',
      tool: 'python3 main.py',
      input: 'def add(a: int, b: int) -> int:\n    return a + b\n\nprint(add("2", "3"))',
      checks: 'Stores hints in __annotations__, does not check argument types',
      output: '23',
      say: 'Python runs the body with whatever objects you pass. "2" + "3" is valid string joining, so it prints 23.'
    },
    {
      name: 'Annotated + mypy',
      tool: 'mypy main.py',
      input: 'def add(a: int, b: int) -> int:\n    return a + b\n\nprint(add("2", "3"))',
      checks: 'Reads : int and -> int before the code runs',
      output: 'error: Argument 1 to "add" has incompatible type "str"; expected "int"  [arg-type]',
      say: 'A static type checker reads the annotations without running the file and catches the mismatch before users see it.'
    },
    {
      name: 'Untyped + mypy',
      tool: 'mypy main.py',
      input: 'def add(a, b):\n    return a + b\n\nprint(add("2", "3"))',
      checks: 'Treats unannotated parameters as Any and skips the body',
      output: 'Success: no issues found in 1 source file',
      say: 'With gradual typing, unannotated functions are left alone by default so you can add hints one function at a time.'
    }
  ];

  let at = $state(0);
  const current = $derived(stages[at]);
</script>

<div class="board">
  <div class="row">
    {#each stages as s, i}
      <button type="button" class="mono" aria-pressed={at === i} onclick={() => (at = i)}>
        {s.name}
      </button>
    {/each}
  </div>

  <div class="grid">
    <div class="card">
      <span class="label">Command</span>
      <p class="mono">{current.tool}</p>
    </div>
    <div class="card">
      <span class="label">What it checks</span>
      <p>{current.checks}</p>
    </div>
  </div>

  <pre class="mono">{current.input}</pre>
  <div class="result">
    <span class="label">Result</span>
    <pre class="mono">{current.output}</pre>
  </div>
  <p class="say" aria-live="polite">{current.say}</p>
</div>

<style>
  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(13rem, 1fr));
    gap: 0.65rem;
  }
  .card {
    border: 1.5px solid var(--line);
    border-radius: 6px;
    padding: 0.65rem 0.8rem;
  }
  .label {
    display: block;
    font-size: 0.8rem;
    color: var(--soft);
    margin-bottom: 0.25rem;
  }
  .card p {
    margin: 0;
  }
  pre {
    margin: 0;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
  }
  .result {
    border-top: 1px solid var(--line);
    padding-top: 0.75rem;
  }
</style>
