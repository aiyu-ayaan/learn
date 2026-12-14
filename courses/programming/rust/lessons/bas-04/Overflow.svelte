<script lang="ts">
  import { calculate, max, min, types, type Int, type Op } from './integers.ts';
  let type = $state<Int>('u8');
  let start = $state<'min' | '100' | 'max'>('max');
  let op = $state<Op>('add');
  const a = $derived(start === 'min' ? min(type) : start === 'max' ? max(type) : 100n);
  const b = $derived(op === 'mul' ? 2n : 1n);
  const r = $derived(calculate(type, a, op, b));
  const starts = [{ id: 'min', name: 'Smallest' }, { id: '100', name: '100' }, { id: 'max', name: 'Largest' }] as const;
  const ops = [{ id: 'sub', name: '- 1', sign: '-' }, { id: 'add', name: '+ 1', sign: '+' }, { id: 'mul', name: '* 2', sign: '*' }] as const;
  const sign = $derived(ops.find((o) => o.id === op)!.sign);
  const verb = $derived({ add: 'add', sub: 'subtract', mul: 'multiply' }[op]);
  const rows = $derived([
    { code: `a ${sign} ${b}`, out: r.fits ? `${r.exact}` : `panic: attempt to ${verb} with overflow` },
    { code: `a.checked_${op}(${b})`, out: r.fits ? `Some(${r.exact})` : 'None' },
    { code: `a.wrapping_${op}(${b})`, out: `${r.wrapped}` },
    { code: `a.saturating_${op}(${b})`, out: `${r.saturated}` },
    { code: `a.overflowing_${op}(${b})`, out: `(${r.wrapped}, ${!r.fits})` },
  ]);
</script>
<div class="board">
  <div class="line"><span>Type</span><div class="row">{#each types as t}<button type="button" class="mono" aria-pressed={type === t} onclick={() => (type = t)}>{t}</button>{/each}</div></div>
  <div class="line"><span>a</span><div class="row">{#each starts as s}<button type="button" aria-pressed={start === s.id} onclick={() => (start = s.id)}>{s.name}</button>{/each}</div></div>
  <div class="line"><span>Calculate</span><div class="row">{#each ops as o}<button type="button" class="mono" aria-pressed={op === o.id} onclick={() => (op = o.id)}>a {o.name}</button>{/each}</div></div>
  <div class="result" aria-live="polite">
    <p class="mono">a = <span class="paper">{a}</span></p>
    <dl>{#each rows as row}<div><dt class="mono">{row.code}</dt><dd class="mono" class:bad={row.out.startsWith('panic')}>{row.out}</dd></div>{/each}</dl>
    <p class="say">{#if r.fits}The exact result fits in {type}, so all five agree.{:else}The exact result is {r.exact}. {type} goes from {min(type)} to {max(type)}, so it does not fit.{/if}</p>
  </div>
</div>
<style>
  .line { display: grid; grid-template-columns: 6rem minmax(0, 1fr); align-items: center; gap: 0.5rem; }
  .line > span { color: var(--soft); }
  .result { border-top: 1px solid var(--line); padding-top: 1.25rem; display: grid; gap: 1rem; grid-template-columns: minmax(0, 1fr); overflow-wrap: anywhere; }
  .paper { padding: 0.2rem 0.7rem; }
  dl { margin: 0; }
  dl div { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr); gap: 0.1rem 1rem; padding: 0.5rem 0; border-bottom: 1px solid var(--line); }
  dt { color: var(--soft); } dd { margin: 0; font-weight: 700; }
  .bad { color: var(--mut-on-mat); }
  @media (max-width: 48rem) { .line, dl div { grid-template-columns: minmax(0, 1fr); } }
</style>
