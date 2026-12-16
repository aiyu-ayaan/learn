<script lang="ts">
  // Outcomes verified with go 1.22.2.
  interface Outcome {
    ok: boolean;
    code: string;
    result: string;
    say: string;
  }

  const receivers = ['(c Counter)', '(c *Counter)'] as const;
  const targets = [
    'v.Inc()',
    'p.Inc()',
    'Counter{}.Inc()',
    'var i Incer = v',
    'var i Incer = &v',
  ] as const;

  const matrix: Record<string, Outcome> = {
    '0-0': {
      ok: true,
      code: 'v := Counter{}\nv.Inc()',
      result: 'Compiles (runs on a copy of v)',
      say: 'Counter is in the method set of Counter. Value receiver methods can be called on any Counter.',
    },
    '0-1': {
      ok: true,
      code: 'p := &Counter{}\np.Inc()',
      result: 'Compiles (Go dereferences (*p).Inc())',
      say: 'The method set of *Counter includes all methods with receiver *Counter OR Counter.',
    },
    '0-2': {
      ok: true,
      code: 'Counter{}.Inc()',
      result: 'Compiles (value receiver needs no address)',
      say: 'A value receiver only needs a value, so a non-addressable literal works.',
    },
    '0-3': {
      ok: true,
      code: 'v := Counter{}\nvar i Incer = v',
      result: 'Compiles (Counter satisfies Incer)',
      say: 'The method set of Counter contains Inc, so Counter implements Incer.',
    },
    '0-4': {
      ok: true,
      code: 'v := Counter{}\nvar i Incer = &v',
      result: 'Compiles (*Counter satisfies Incer)',
      say: 'The method set of *Counter contains all Counter methods too, so *Counter implements Incer.',
    },
    '1-0': {
      ok: true,
      code: 'v := Counter{}\nv.Inc()',
      result: 'Compiles (shorthand for (&v).Inc())',
      say: 'Because v is an addressable variable, Go automatically takes &v for a direct call.',
    },
    '1-1': {
      ok: true,
      code: 'p := &Counter{}\np.Inc()',
      result: 'Compiles (calls (*Counter).Inc)',
      say: 'p already has type *Counter, which matches the pointer receiver directly.',
    },
    '1-2': {
      ok: false,
      code: 'Counter{}.Inc()',
      result: 'cannot call pointer method Inc on Counter',
      say: 'Counter{} is not addressable, so Go cannot take &Counter{} to pass to (c *Counter).',
    },
    '1-3': {
      ok: false,
      code: 'v := Counter{}\nvar i Incer = v',
      result: 'Counter does not implement Incer (method Inc has pointer receiver)',
      say: 'The method set of Counter only has value-receiver methods. Interface assignment cannot take &v because the value inside an interface is not addressable.',
    },
    '1-4': {
      ok: true,
      code: 'v := Counter{}\nvar i Incer = &v',
      result: 'Compiles (*Counter satisfies Incer)',
      say: '&v has type *Counter, whose method set includes (c *Counter) Inc().',
    },
  };

  let rec = $state(0);
  let tgt = $state(3);
  const now = $derived(matrix[`${rec}-${tgt}`]);
</script>

<div class="board">
  <div class="row" role="group" aria-label="Receiver">
    {#each receivers as label, i}
      <button type="button" class="mono" aria-pressed={rec === i} onclick={() => (rec = i)}>func {label} Inc()</button>
    {/each}
  </div>
  <div class="row" role="group" aria-label="Call or assignment">
    {#each targets as label, i}
      <button type="button" class="mono" aria-pressed={tgt === i} onclick={() => (tgt = i)}>{label}</button>
    {/each}
  </div>

  <pre class="mono">{now.code}</pre>

  <div class="result" class:bad={!now.ok}>
    <p>{now.ok ? 'Allowed' : 'Compiler error'}</p>
    <pre class="mono" aria-live="polite">{now.result}</pre>
  </div>

  <p class="say" aria-live="polite">{now.say}</p>
</div>

<style>
  .result { border-top: 1px solid var(--line); padding-top: 0.9rem; }
  .result p { color: var(--soft); margin-bottom: 0.35rem; }
  .result.bad pre { color: var(--ink); border-left: 3px solid #e06c75; padding-left: 0.75rem; }
</style>
