<script lang="ts">
  // A text as a reader sees it, as code points, and as the units that the language counts. Shared by the lessons on text.
  let { unit, length, index }: { unit: 'byte' | 'utf16' | 'point'; /** Code that gives the length. */ length: string; /** Code for one unit, with # for the number. */ index: string } = $props();
  const texts = ['hi', 'né', '日本', '👍', '👍🏽'];
  let at = $state(1);
  let i = $state(1);
  const points = $derived([...texts[at]]);
  const split = (c: string) => unit === 'byte' ? Array.from(new TextEncoder().encode(c), (b) => b.toString(16).padStart(2, '0')) : unit === 'utf16' ? c.split('').map((u) => u.charCodeAt(0).toString(16).padStart(4, '0')) : [c];
  const units = $derived(points.flatMap((c, p) => split(c).map((text, part, all) => ({ text, p, whole: all.length === 1 }))));
  const seen = $derived([...new Intl.Segmenter('en', { granularity: 'grapheme' }).segment(texts[at])].length);
  const name = $derived({ byte: ['byte', 'bytes'], utf16: ['unit', 'units'], point: ['code point', 'code points'] }[unit]);
  const code = (c: string) => `U+${c.codePointAt(0)!.toString(16).toUpperCase().padStart(4, '0')}`;
  function choose(n: number) { at = n; i = Math.min(i, [...texts[n]].flatMap(split).length - 1); }
</script>
<div class="board">
  <div class="row" role="group" aria-label="Text">{#each texts as t, n}<button type="button" aria-pressed={at === n} onclick={() => choose(n)}>{t}</button>{/each}</div>
  <div class="points">{#each points as c, p}<div><p class="mono">{code(c)}</p><div class="units">{#each units as u, n}{#if u.p === p}<button type="button" class="mono" aria-pressed={i === n} aria-label={`${name[0]} ${n}`} onclick={() => (i = n)}>{u.text}<small>{n}</small></button>{/if}{/each}</div></div>{/each}</div>
  <dl aria-live="polite"><dt class="mono">{length}</dt><dd>{units.length} {name[units.length === 1 ? 0 : 1]}</dd>{#if unit !== 'point'}<dt>Code points</dt><dd>{points.length}</dd>{/if}<dt>What a reader sees</dt><dd>{seen}</dd></dl>
  <p class="say" aria-live="polite"><span class="mono">{index.replace('#', `${i}`)}</span> {units[i].whole ? (points.length > seen ? 'gives one code point, but only a part of what a reader sees.' : 'gives a whole character.') : 'gives only a part of a character.'}</p>
</div>
<style>
  .points { display: flex; flex-wrap: wrap; gap: 1rem; min-height: 7rem; } .points > div { border-top: 3px solid var(--good); padding-top: 0.4rem; } .units { display: flex; gap: 3px; margin-top: 0.4rem; }
  .board .units button { display: grid; justify-items: center; padding: 0.4rem 0.6rem; } small { font-weight: 400; }
  dl { display: grid; grid-template-columns: auto 1fr; gap: 0.3rem 1.2rem; margin: 0; } dd { margin: 0; font-weight: 700; }
</style>
