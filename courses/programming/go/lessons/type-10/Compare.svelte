<script lang="ts">
  // Outcomes verified with go 1.22.2.
  interface Case {
    name: string;
    status: 'true' | 'false' | 'compile' | 'panic';
    code: string;
    result: string;
    say: string;
  }

  const items: Case[] = [
    {
      name: 'Point == Point',
      status: 'true',
      code: 'type Point struct{ X, Y int }\na := Point{1, 2}\nb := Point{1, 2}\nfmt.Println(a == b)',
      result: 'true',
      say: 'Every field of Point is comparable, so Point can be compared with == and used as a map key.',
    },
    {
      name: '[]int in struct',
      status: 'compile',
      code: 'type Bag struct{ Items []int }\nvar m map[Bag]string',
      result: 'invalid map key type Bag',
      say: 'A slice is not comparable, so any struct containing a slice cannot be compared or used as a map key. The compiler catches this.',
    },
    {
      name: 'any: int vs int',
      status: 'true',
      code: 'var a any = 3\nvar b any = 3\nfmt.Println(a == b)',
      result: 'true',
      say: 'Two interface values are equal if both are nil, or if their dynamic types match and their values are equal.',
    },
    {
      name: 'any: int vs string',
      status: 'false',
      code: 'var a any = 3\nvar b any = "3"\nfmt.Println(a == b)',
      result: 'false',
      say: 'Their dynamic types differ (int vs string), so a == b is false without panicking.',
    },
    {
      name: 'any: []int vs []int',
      status: 'panic',
      code: 'var a any = []int{1}\nvar b any = []int{1}\nfmt.Println(a == b)',
      result: 'panic: runtime error: comparing uncomparable type []int',
      say: 'The compiler allows == on interfaces. At runtime, both hold []int, which is not comparable, so Go panics.',
    },
    {
      name: 'any: nil vs nil',
      status: 'true',
      code: 'var a any\nvar b any\nfmt.Println(a == b)',
      result: 'true',
      say: 'Two nil interfaces are equal.',
    },
  ];

  let at = $state(4);
  const now = $derived(items[at]);
</script>

<div class="board">
  <div class="row" role="group" aria-label="Comparison case">
    {#each items as item, i}
      <button type="button" class="mono" aria-pressed={at === i} onclick={() => (at = i)}>{item.name}</button>
    {/each}
  </div>

  <pre class="mono">{now.code}</pre>

  <div class="result" class:bad={now.status === 'compile' || now.status === 'panic'}>
    <p>{now.status === 'compile' ? 'Compiler error' : now.status === 'panic' ? 'Runtime panic' : 'Output'}</p>
    <pre class="mono" aria-live="polite">{now.result}</pre>
  </div>

  <p class="say" aria-live="polite">{now.say}</p>
</div>

<style>
  .result { border-top: 1px solid var(--line); padding-top: 0.9rem; }
  .result p { color: var(--soft); margin-bottom: 0.35rem; }
  .result.bad pre { border-left: 3px solid #e06c75; padding-left: 0.75rem; }
</style>
