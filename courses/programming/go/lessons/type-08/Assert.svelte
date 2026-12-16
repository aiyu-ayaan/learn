<script lang="ts">
  // Outputs and panic messages verified with go 1.22.2.
  interface Outcome {
    ok: boolean;
    code: string;
    result: string;
    say: string;
  }

  const values = ['42 (int)', '"hi" (string)', 'nil'] as const;
  const ops = ['n := v.(int)', 'n, ok := v.(int)', 'switch x := v.(type)'] as const;

  const valInit = [
    'var v any = 42',
    'var v any = "hi"',
    'var v any = nil',
  ];

  const matrix: Record<string, Outcome> = {
    '0-0': {
      ok: true,
      code: `${valInit[0]}\nn := v.(int)\nfmt.Println(n)`,
      result: '42',
      say: 'v holds an int, so v.(int) succeeds and returns 42.',
    },
    '0-1': {
      ok: true,
      code: `${valInit[0]}\nn, ok := v.(int)\nfmt.Println(n, ok)`,
      result: '42 true',
      say: 'v holds an int, so n is 42 and ok is true.',
    },
    '0-2': {
      ok: true,
      code: `${valInit[0]}\nswitch x := v.(type) {\ncase int:\n\tfmt.Printf("int %d\\n", x)\ncase string:\n\tfmt.Printf("string %q\\n", x)\ndefault:\n\tfmt.Println("other")\n}`,
      result: 'int 42',
      say: 'The type switch matches case int, and x has static type int inside that branch.',
    },
    '1-0': {
      ok: false,
      code: `${valInit[1]}\nn := v.(int)`,
      result: 'panic: interface conversion: interface {} is string, not int',
      say: 'Without the ok variable, a wrong type assertion panics at runtime.',
    },
    '1-1': {
      ok: true,
      code: `${valInit[1]}\nn, ok := v.(int)\nfmt.Println(n, ok)`,
      result: '0 false',
      say: 'The comma-ok form never panics: ok is false and n gets the zero value of int (0).',
    },
    '1-2': {
      ok: true,
      code: `${valInit[1]}\nswitch x := v.(type) {\ncase int:\n\tfmt.Printf("int %d\\n", x)\ncase string:\n\tfmt.Printf("string %q\\n", x)\ndefault:\n\tfmt.Println("other")\n}`,
      result: 'string "hi"',
      say: 'The type switch matches case string, and x has static type string inside that branch.',
    },
    '2-0': {
      ok: false,
      code: `${valInit[2]}\nn := v.(int)`,
      result: 'panic: interface conversion: interface {} is nil, not int',
      say: 'A nil interface holds no concrete type, so a single-value assertion panics.',
    },
    '2-1': {
      ok: true,
      code: `${valInit[2]}\nn, ok := v.(int)\nfmt.Println(n, ok)`,
      result: '0 false',
      say: 'Even for nil, the comma-ok form safely reports ok = false and n = 0.',
    },
    '2-2': {
      ok: true,
      code: `${valInit[2]}\nswitch x := v.(type) {\ncase int:\n\tfmt.Printf("int %d\\n", x)\ncase string:\n\tfmt.Printf("string %q\\n", x)\ndefault:\n\tfmt.Println("other")\n}`,
      result: 'other',
      say: 'A nil interface matches case nil if present, or falls into default.',
    },
  };

  let val = $state(1);
  let op = $state(1);
  const now = $derived(matrix[`${val}-${op}`]);
</script>

<div class="board">
  <div class="row" role="group" aria-label="Value in v">
    {#each values as label, i}
      <button type="button" class="mono" aria-pressed={val === i} onclick={() => (val = i)}>{label}</button>
    {/each}
  </div>
  <div class="row" role="group" aria-label="Operation">
    {#each ops as label, i}
      <button type="button" class="mono" aria-pressed={op === i} onclick={() => (op = i)}>{label}</button>
    {/each}
  </div>

  <pre class="mono">{now.code}</pre>

  <div class="result" class:bad={!now.ok}>
    <p>{now.ok ? 'Output' : 'Runtime panic'}</p>
    <pre class="mono" aria-live="polite">{now.result}</pre>
  </div>

  <p class="say" aria-live="polite">{now.say}</p>
</div>

<style>
  .result { border-top: 1px solid var(--line); padding-top: 0.9rem; }
  .result p { color: var(--soft); margin-bottom: 0.35rem; }
  .result.bad pre { border-left: 3px solid #e06c75; padding-left: 0.75rem; }
</style>
