<script lang="ts">
  interface Example {
    label: string;
    src: string;
    tokens: string;
    ast: string;
    result: string;
    say: string;
  }

  const examples: Example[] = [
    {
      label: '2 + 3 * 4',
      src: '2 + 3 * 4',
      tokens: 'num(2), +, num(3), *, num(4)',
      ast: 'Bin(+, Num(2), Bin(*, Num(3), Num(4)))',
      result: '14',
      say: 'term() binds * tighter than expr() binds +, so 3 * 4 sits deeper in the tree and evaluates first.',
    },
    {
      label: '(2 + 3) * 4',
      src: '(2 + 3) * 4',
      tokens: '(, num(2), +, num(3), ), *, num(4)',
      ast: 'Bin(*, Bin(+, Num(2), Num(3)), Num(4))',
      result: '20',
      say: 'Parentheses are handled in primary(), forcing 2 + 3 to become the left child of *.',
    },
    {
      label: 'let x = 5; x * 2 + 1',
      src: 'let x = 5; x * 2 + 1',
      tokens: 'let, id(x), =, num(5), ;, id(x), *, num(2), +, num(1)',
      ast: '[Let(x, Num(5)), Bin(+, Bin(*, Var(x), Num(2)), Num(1))]',
      result: '11',
      say: 'Let(x, 5) stores x in the env Map; the second statement looks up x and evaluates to 11.',
    },
  ];

  let at = $state(0);
  const now = $derived(examples[at]);
</script>

<div class="board">
  <div class="row">
    {#each examples as ex, i}
      <button type="button" class="mono" aria-pressed={at === i} onclick={() => (at = i)}>
        {ex.label}
      </button>
    {/each}
  </div>

  <div class="stages" role="region" aria-label="Interpreter stages">
    <div class="stage mono">
      <span class="label">1. Tokens (tokenize)</span>
      <span>{now.tokens}</span>
    </div>
    <div class="stage mono">
      <span class="label">2. Tree / AST (parse)</span>
      <span>{now.ast}</span>
    </div>
    <div class="paper stage mono">
      <span class="label-dark">3. Result (evaluate)</span>
      <strong>{now.result}</strong>
    </div>
  </div>

  <p class="say" aria-live="polite">{now.say}</p>
</div>

<style>
  .stages {
    display: grid;
    gap: 0.55rem;
  }
  .stage {
    display: grid;
    gap: 0.25rem;
    padding: 0.55rem 0.75rem;
    border-radius: var(--radius-s);
    border: 1.5px solid var(--line);
    background: var(--panel);
    font-size: 0.9rem;
    overflow-wrap: anywhere;
  }
  .paper.stage {
    background: var(--paper);
    color: var(--paper-ink);
    border-color: var(--paper);
  }
  .label {
    color: var(--soft);
    font-size: 0.78rem;
  }
  .label-dark {
    font-size: 0.78rem;
    opacity: 0.75;
  }
</style>
