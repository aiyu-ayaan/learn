<script lang="ts">
  // What happens at the ends of an integer type. Shared by the lessons on integers in Go, C++ and Java.
  let { types, lang }: { types: { name: string; bits: number; signed: boolean }[]; lang: 'go' | 'cpp' | 'java' } = $props();
  let at = $state(0);
  let from = $state<'min' | 'zero' | 'max'>('max');
  let op = $state<'++' | '--' | '*= 2'>('++');
  const type = $derived(types[at]);
  const min = $derived(type.signed ? -(2n ** BigInt(type.bits - 1)) : 0n);
  const max = $derived(2n ** BigInt(type.signed ? type.bits - 1 : type.bits) - 1n);
  const a = $derived(from === 'min' ? min : from === 'max' ? max : 0n);
  const exact = $derived(op === '++' ? a + 1n : op === '--' ? a - 1n : a * 2n);
  const result = $derived(type.signed ? BigInt.asIntN(type.bits, exact) : BigInt.asUintN(type.bits, exact));
  const fits = $derived(exact === result);
  // C++ calculates small types as int, so only int and larger can overflow.
  const undefinedHere = $derived(!fits && lang === 'cpp' && type.signed && type.bits >= 32);
  const bytes = (n: bigint) => BigInt.asUintN(type.bits, n).toString(2).padStart(type.bits, '0').match(/.{8}/g)!;
</script>
<div class="board">
  <div class="line"><span>Type</span><div class="row">{#each types as t, i}<button type="button" class="mono" aria-pressed={at === i} onclick={() => (at = i)}>{t.name}</button>{/each}</div></div>
  <div class="line"><span>Start at</span><div class="row">{#each [['min', 'Smallest'], ['zero', 'Zero'], ['max', 'Largest']] as const as [id, label]}<button type="button" aria-pressed={from === id} onclick={() => (from = id)}>{label}</button>{/each}</div></div>
  <div class="line"><span>Then</span><div class="row">{#each ['++', '--', '*= 2'] as const as o}<button type="button" class="mono" aria-pressed={op === o} onclick={() => (op = o)}>a{o === '*= 2' ? ' *= 2' : o}</button>{/each}</div></div>
  <div class="out" aria-live="polite">
    <p class="mono">a = {a}</p><p class="bits">{#each bytes(a) as b}<span class="paper">{b}</span>{/each}</p>
    <p class="mono">{#if undefinedHere}no defined result{:else}a = <b>{result}</b>{/if}</p>
    <p class="bits">{#if !undefinedHere}{#each bytes(result) as b}<span class="paper">{b}</span>{/each}{/if}</p>
  </div>
  <p class="say" aria-live="polite">
    {#if fits}The result fits.
    {:else if undefinedHere}The exact result is {exact}. It does not fit, and for a signed type C++ does not say what happens. This is undefined behaviour.
    {:else}The exact result is {exact}. It needs more than {type.bits} bits, so only the last {type.bits} are kept.{/if}
  </p>
</div>
<style>
  .line { display: grid; grid-template-columns: 5rem minmax(0, 1fr); align-items: center; gap: 0.5rem; } .line > span { color: var(--soft); }
  .out { border-top: 1px solid var(--line); padding-top: 1rem; display: grid; gap: 0.6rem; align-content: start; min-height: 13rem; }
  .bits { display: flex; flex-wrap: wrap; gap: 3px; min-height: 1.9rem; } .paper { padding: 0.1rem 0.35rem; letter-spacing: 0.04em; }
  @media (max-width: 48rem) { .line { grid-template-columns: minmax(0, 1fr); } .out { min-height: 17rem; } }
</style>
