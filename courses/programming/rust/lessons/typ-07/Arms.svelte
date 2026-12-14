<script lang="ts">
  // Messages from rustc 1.100.1.
  const named = [
    { code: '..0 => "ice"', word: 'ice', fits: (t: number) => t < 0 },
    { code: '0 => "zero"', word: 'zero', fits: (t: number) => t === 0 },
    { code: '1..=20 => "cool"', word: 'cool', fits: (t: number) => t >= 1 && t <= 20 },
  ];
  const rest = { code: '_ => "warm"', word: 'warm', fits: () => true };
  const places = [{ name: '_ last', arms: [...named, rest] }, { name: '_ first', arms: [rest, ...named] }, { name: 'without _', arms: named }];
  let t = $state(15);
  let place = $state(0);
  const arms = $derived(places[place].arms);
  const valid = $derived(place !== 2);
  const hit = $derived(valid ? arms.findIndex((a) => a.fits(t)) : -1);
  const result = (i: number) => (!valid ? '' : i < hit ? 'does not fit' : i === hit ? 'fits, runs' : 'not checked');
</script>
<div class="board">
  <div class="row"><span>t is</span>{#each [-5, 0, 15, 30] as v}<button type="button" class="mono" aria-pressed={t === v} onclick={() => (t = v)}>{v}</button>{/each}</div>
  <div class="row"><span>Arms</span>{#each places as p, i}<button type="button" aria-pressed={place === i} onclick={() => (place = i)}>{p.name}</button>{/each}</div>
  <div>
    <code class="head">match t {'{'}</code>
    <ol aria-live="polite">{#each arms as a, i}<li class:hit={i === hit} class:off={valid && i > hit}><code>{a.code}</code><span>{result(i)}</span></li>{/each}</ol>
    <code class="head">{'}'}</code>
  </div>
  <p class="say" aria-live="polite">
    {#if !valid}<b>Does not compile.</b> error[E0004]: non-exhaustive patterns: <code>21_i32..=i32::MAX</code> not covered. The compiler found the numbers without an arm, whatever <code>t</code> is.
    {:else}The value of the <code>match</code> is <b>"{arms[hit].word}"</b>.{#if place === 1}&nbsp;<code>_</code> fits everything, so the arms below are never reached. The compiler warns: unreachable pattern.{/if}{/if}
  </p>
</div>
<style>
  ol { list-style: none; margin: 0.5rem 0; padding: 0; border-top: 1px solid var(--line); }
  li { margin: 0 !important; display: flex; flex-wrap: wrap; justify-content: space-between; gap: 0.2rem 1rem; padding: 0.6rem 0.8rem; border-bottom: 1px solid var(--line); border-left: 4px solid transparent; min-height: 3rem; }
  .hit { border-left-color: var(--good); background: var(--raised); font-weight: 700; }
  .off { color: var(--off); }
  li code, .head { background: none; padding: 0; }
  .say { min-height: 5em; }
</style>
