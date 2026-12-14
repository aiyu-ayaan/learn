<script lang="ts">
  // Every result follows the rules of the Java Language Specification, 5.1.2 and 5.1.3. JavaScript has the same rule for 32 bits.
  const values = [['100', 100, 'int'], ['200', 200, 'int'], ['300', 300, 'int'], ['3.99', 3.99, 'double'], ['-3.99', -3.99, 'double'], ['3e10', 3e10, 'double']] as const;
  const types = [['byte', 8], ['short', 16], ['int', 32], ['double', 64]] as const;
  let v = $state(1);
  let t = $state(0);
  const [text, value, from] = $derived(values[v]);
  const [to, bits] = $derived(types[t]);
  const whole = $derived(Math.max(-(2 ** 31), Math.min(2 ** 31 - 1, Math.trunc(value))));
  const result = $derived(to === 'double' ? value : bits === 32 ? whole : (whole << (32 - bits)) >> (32 - bits));
  const shown = $derived(to === 'double' && Number.isInteger(result) ? (value === 3e10 ? '3.0E10' : `${result}.0`) : `${result}`);
  const needs = $derived(from === 'double' ? to !== 'double' : bits < 32);
  const say = $derived(
    !needs ? (from === to ? 'The same type. Nothing is converted.' : 'Every int fits into a double, so no cast is needed.')
      : bits === 32 ? (value === 3e10 ? 'Too large for an int. A cast from double stops at the largest int.' : 'The fraction is cut off, towards 0. It is not rounded.')
      : from === 'double' && value === 3e10 ? `First to int, which stops at 2147483647. Then only the last ${bits} bits are kept.`
      : whole === result ? (from === 'double' ? `The fraction is cut off, and the rest fits into ${bits} bits.` : `It fits into ${bits} bits. A variable still needs the cast, because the compiler does not know its value.`)
      : `Only the last ${bits} bits are kept, and they mean another number.`,
  );
</script>
<div class="board">
  <div class="row" role="group" aria-label="Value">{#each values as [label], i}<button type="button" class="mono" aria-pressed={v === i} onclick={() => (v = i)}>{label}</button>{/each}</div>
  <div class="row" role="group" aria-label="Type">{#each types as [label], i}<button type="button" class="mono" aria-pressed={t === i} onclick={() => (t = i)}>{label}</button>{/each}</div>
  <pre>{`${from} x = ${from === 'double' && text === '3e10' ? '3e10' : text};\n${to} y = ${needs ? `(${to}) ` : ''}x;`}</pre>
  <p aria-live="polite">y is <b class="mono paper">{shown}</b></p>
  <p class="say" aria-live="polite">{say}</p>
</div>
<style>.paper { padding: 0.3rem 0.7rem; }</style>
