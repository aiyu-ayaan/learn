<script lang="ts">
  // Outputs verified with go1.22.2 (allverbs.go).
  const values = [
    { label: 'string', expr: '"go"', decl: 'v := "go"' },
    { label: 'int', expr: '42', decl: 'v := 42' },
    { label: 'bool', expr: 'true', decl: 'v := true' },
    { label: 'point', expr: 'point{X: 3, Y: 4}', decl: 'v := point{X: 3, Y: 4}' },
  ];

  const verbs = [
    {
      verb: '%v',
      say: 'Default format for the value.',
      outputs: ['go', '42', 'true', '{3 4}'],
    },
    {
      verb: '%+v',
      say: 'Default format, adding field names on structs.',
      outputs: ['go', '42', 'true', '{X:3 Y:4}'],
    },
    {
      verb: '%#v',
      say: 'Go-syntax representation of the value.',
      outputs: ['"go"', '42', 'true', 'main.point{X:3, Y:4}'],
    },
    {
      verb: '%T',
      say: 'Go-syntax representation of the type of the value.',
      outputs: ['string', 'int', 'bool', 'main.point'],
    },
    {
      verb: '%q',
      say: 'Quoted string or character literal (%!q on types that do not support it).',
      outputs: ['"go"', "'*'", '%!q(bool=true)', "{'\\x03' '\\x04'}"],
    },
    {
      verb: '%d',
      say: 'Base-10 integer (%!d on non-integer types).',
      outputs: ['%!d(string=go)', '42', '%!d(bool=true)', '{3 4}'],
    },
  ];

  let valIdx = $state(3);
  let verbIdx = $state(1);
</script>

<div class="board">
  <div class="row" role="group" aria-label="Choose a value">
    {#each values as val, i}
      <button type="button" class="mono" aria-pressed={valIdx === i} onclick={() => (valIdx = i)}>
        {val.expr}
      </button>
    {/each}
  </div>
  <div class="row" role="group" aria-label="Choose a verb">
    {#each verbs as v, i}
      <button type="button" class="mono" aria-pressed={verbIdx === i} onclick={() => (verbIdx = i)}>
        {v.verb}
      </button>
    {/each}
  </div>
  <div class="result">
    <pre class="mono">{values[valIdx].decl}
fmt.Printf("{verbs[verbIdx].verb}\n", v)</pre>
    <p class="mono out" aria-live="polite">Output: {verbs[verbIdx].outputs[valIdx]}</p>
  </div>
  <p class="say" aria-live="polite">{verbs[verbIdx].say}</p>
</div>

<style>
  .result {
    display: grid;
    gap: 0.4rem;
  }
  pre {
    margin: 0;
  }
  .out {
    margin: 0;
    color: var(--ink);
  }
</style>
