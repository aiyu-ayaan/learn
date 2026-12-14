<script lang="ts">
  import { bytes, cast, explain, targets, type Source, type Target } from './cast.ts';
  const sources: { text: string; from: Source }[] = [
    { text: '300_i32', from: { type: 'i32', value: 300n } },
    { text: '-1_i32', from: { type: 'i32', value: -1n } },
    { text: '200_u8', from: { type: 'u8', value: 200n } },
    { text: '3.99', from: { type: 'f64', value: 3.99 } },
    { text: '-5.5', from: { type: 'f64', value: -5.5 } },
    { text: '1e30', from: { type: 'f64', value: 1e30 } },
    { text: 'f64::NAN', from: { type: 'f64', value: NaN } },
  ];
  let at = $state(0);
  let to = $state<Target>('u8');
  const source = $derived(sources[at]);
  const from = $derived(source.from);
  const result = $derived(cast(from, to));
  const before = $derived(from.type === 'f64' ? undefined : bytes(from.value, from.type));
  const after = $derived(bytes(result, to));
</script>
<div class="board">
  <div class="line"><span>Value</span><div class="row">{#each sources as s, i}<button type="button" class="mono" aria-pressed={at === i} onclick={() => (at = i)}>{s.text}</button>{/each}</div></div>
  <div class="line"><span>as</span><div class="row">{#each targets as t}<button type="button" class="mono" aria-pressed={to === t} onclick={() => (to = t)}>{t}</button>{/each}</div></div>
  <div class="out" aria-live="polite">
    <p class="mono big">{source.text} as {to} &nbsp;<b>{result}</b></p>
    <div class="bytes"><span>{from.type}</span>{#if before}<div class="cells">{#each before as b, i}<span class="paper" class:lost={i >= after.length}>{b}</span>{/each}</div>{:else}<span class="paper wide">{source.text}</span>{/if}</div>
    <div class="bytes"><span>{to}</span><div class="cells">{#each after as b}<span class="paper">{b}</span>{/each}</div></div>
  </div>
  <p class="say" aria-live="polite">{explain(from, to)}</p>
</div>
<style>
  .line { display: grid; grid-template-columns: 4rem minmax(0, 1fr); align-items: center; gap: 0.5rem; }
  .line > span, .bytes > span:first-child { color: var(--soft); }
  .out { border-top: 1px solid var(--line); padding-top: 1.25rem; display: grid; gap: 0.9rem; grid-template-columns: minmax(0, 1fr); }
  .big { font-size: 1.25rem; overflow-wrap: anywhere; }
  .bytes { display: grid; grid-template-columns: 4rem minmax(0, 1fr); align-items: center; }
  .bytes > span:first-child { font-family: var(--code); }
  .cells { display: flex; gap: 2px; }
  .cells span { flex: 0 1 3rem; min-width: 0; line-height: 2.6rem; text-align: center; }
  .cells .lost { background: none; color: var(--off); outline: 1.5px dashed var(--off); outline-offset: -2px; text-decoration: line-through; }
  .wide { width: fit-content; padding: 0 0.8rem; line-height: 2.6rem; }
  @media (max-width: 48rem) { .line { grid-template-columns: minmax(0, 1fr); } .bytes { grid-template-columns: 2.6rem minmax(0, 1fr); } .cells span { font-size: 0.85rem; } }
</style>
