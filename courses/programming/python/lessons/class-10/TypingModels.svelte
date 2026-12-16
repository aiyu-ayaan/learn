<script lang="ts">
  interface ModelCase {
    name: string;
    rule: string;
    inherit: string;
    whenChecked: string;
    example: string;
    say: string;
  }

  const models: ModelCase[] = [
    {
      name: 'Duck typing',
      rule: 'No base class, no static contract',
      inherit: 'Not needed',
      whenChecked: 'When the method is called at runtime',
      example: 'def render(item): item.draw()',
      say: 'Any object with draw() works. A missing method fails only when that line runs.'
    },
    {
      name: 'abc.ABC',
      rule: 'Nominal: class must inherit from the ABC',
      inherit: 'Required: class Square(Shape):',
      whenChecked: 'At instantiation: Square() fails if abstract methods are missing',
      example: 'class Shape(ABC):\n    @abstractmethod\n    def area(self) -> float: ...',
      say: 'Subclasses must inherit from Shape and implement every @abstractmethod before an instance can be created.'
    },
    {
      name: 'typing.Protocol',
      rule: 'Structural: class only needs matching methods',
      inherit: 'Not needed (Button does not inherit Drawable)',
      whenChecked: 'By a type checker before running (or isinstance with @runtime_checkable)',
      example: 'class Drawable(Protocol):\n    def draw(self) -> str: ...',
      say: 'Button matches Drawable without inheriting from it. This works even for classes you do not own.'
    }
  ];

  let at = $state(0);
  const current = $derived(models[at]);
</script>

<div class="board">
  <div class="row">
    {#each models as m, i}
      <button type="button" class="mono" aria-pressed={at === i} onclick={() => (at = i)}>
        {m.name}
      </button>
    {/each}
  </div>

  <div class="grid">
    <div class="card">
      <span class="label">Contract</span>
      <p>{current.rule}</p>
    </div>
    <div class="card">
      <span class="label">Inheritance</span>
      <p>{current.inherit}</p>
    </div>
    <div class="card">
      <span class="label">Checked</span>
      <p>{current.whenChecked}</p>
    </div>
  </div>

  <pre class="mono">{current.example}</pre>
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
</style>
