<script lang="ts">
  interface GenericView {
    name: string;
    signature: string;
    call: string;
    bound: string;
    inferredT: string;
    returnType: string;
    nextLine: string;
    say: string;
  }

  const views: GenericView[] = [
    {
      name: 'object (loses type)',
      signature: 'def first(items: list[object]) -> object:',
      call: 'n = first([10, 20])',
      bound: 'None',
      inferredT: 'No type parameter',
      returnType: 'object',
      nextLine: 'n + 1  ->  mypy error: Unsupported operand types for + ("object" and "int")',
      say: 'object forgets that the list held ints, so mypy blocks n + 1.'
    },
    {
      name: 'Unbounded [T] with int',
      signature: 'def first[T](items: list[T]) -> T:',
      call: 'n = first([10, 20])',
      bound: 'None (any type)',
      inferredT: 'T = int',
      returnType: 'int',
      nextLine: 'n + 1  ->  OK (int + int)',
      say: 'list[int] binds T to int, so the return type becomes int and n + 1 passes.'
    },
    {
      name: 'Unbounded [T] with str',
      signature: 'def first[T](items: list[T]) -> T:',
      call: 's = first(["a", "b"])',
      bound: 'None (any type)',
      inferredT: 'T = str',
      returnType: 'str',
      nextLine: 's.upper()  ->  OK (str has .upper())',
      say: 'The same function binds T to str when given list[str], keeping full checking.'
    },
    {
      name: 'Bounded [T: Animal]',
      signature: 'def greet[T: Animal](pet: T) -> T:',
      call: 'd = greet(Dog())',
      bound: 'T must be Animal or a subclass',
      inferredT: 'T = Dog',
      returnType: 'Dog',
      nextLine: 'greet("cat")  ->  mypy error: Value of type variable "T" of "greet" cannot be "str"',
      say: 'A bound lets greet call pet.speak() safely while still returning the exact subclass Dog.'
    }
  ];

  let at = $state(0);
  const current = $derived(views[at]);
</script>

<div class="board">
  <div class="row">
    {#each views as v, i}
      <button type="button" class="mono" aria-pressed={at === i} onclick={() => (at = i)}>
        {v.name}
      </button>
    {/each}
  </div>

  <pre class="mono">{current.signature}
{current.call}</pre>

  <div class="grid">
    <div class="card">
      <span class="label">Bound</span>
      <p class="mono">{current.bound}</p>
    </div>
    <div class="card">
      <span class="label">Inferred T</span>
      <p class="mono">{current.inferredT}</p>
    </div>
    <div class="card">
      <span class="label">Return type</span>
      <p class="mono">{current.returnType}</p>
    </div>
  </div>

  <div class="result">
    <span class="label">Next line</span>
    <pre class="mono">{current.nextLine}</pre>
  </div>
  <p class="say" aria-live="polite">{current.say}</p>
</div>

<style>
  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(11rem, 1fr));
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
