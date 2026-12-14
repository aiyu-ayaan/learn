<script lang="ts">
  import { add, exact, print, store, type Float } from './floats.ts';
  const sums = [{ a: 0.1, b: 0.2, c: 0.3 }, { a: 0.5, b: 0.25, c: 0.75 }, { a: 0.1, b: 0.7, c: 0.8 }, { a: 1.1, b: 2.2, c: 3.3 }];
  let at = $state(0);
  let type = $state<Float>('f64');
  const s = $derived(sums[at]);
  const [a, b, c] = $derived([store(s.a, type), store(s.b, type), store(s.c, type)]);
  const sum = $derived(add(a, b, type));
  const rows = $derived([{ name: `${s.a}`, value: a }, { name: `${s.b}`, value: b }, { name: `${s.a} + ${s.b}`, value: sum }, { name: `${s.c}`, value: c }]);
</script>
<div class="board">
  <div class="row">{#each sums as x, i}<button type="button" class="mono" aria-pressed={at === i} onclick={() => (at = i)}>{x.a} + {x.b}</button>{/each}</div>
  <div class="row">{#each ['f64', 'f32'] as const as t}<button type="button" class="mono" aria-pressed={type === t} onclick={() => (type = t)}>{t}</button>{/each}</div>
  <div aria-live="polite" class="out">
    <dl>{#each rows as row}<div><dt class="mono">{row.name}</dt><dd><span class="paper">{exact(row.value)}</span></dd></div>{/each}</dl>
    <p class="mono">println!("{'{}'}", {s.a} + {s.b}) &nbsp;<b>{print(sum, type)}</b></p>
    <p class="mono">{s.a} + {s.b} == {s.c} &nbsp;<b>{sum === c}</b></p>
  </div>
  <p class="say" aria-live="polite">{#if a === s.a && exact(a) === String(s.a) && exact(b) === String(s.b)}These numbers are sums of halves and quarters, so they are stored exactly.{:else if sum === c}The stored values are not exact, but this time the small errors meet at the same number. You cannot count on that.{:else}The stored values are a little off. After the addition, the error is large enough to lead to another number.{/if}</p>
</div>
<style>
  dl { margin: 0; display: grid; gap: 0.6rem; }
  dl div { display: grid; grid-template-columns: 7rem minmax(0, 1fr); gap: 0.2rem 1rem; align-items: baseline; }
  dd { margin: 0; } dt { color: var(--soft); }
  .paper { display: inline-block; padding: 0.3rem 0.6rem; overflow-wrap: anywhere; font-size: 0.95rem; }
  .out { display: grid; gap: 1rem; grid-template-columns: minmax(0, 1fr); overflow-wrap: anywhere; }
  .out > p { margin: 0 !important; }
  @media (max-width: 48rem) { dl div { grid-template-columns: minmax(0, 1fr); } }
</style>
