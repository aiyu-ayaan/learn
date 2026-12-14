<script lang="ts">
  // Two objects and the references to them. `count` frees at zero references, as Python does. `reach` frees what no variable leads to.
  let { mode }: { mode: 'count' | 'reach' } = $props();
  let links = $state({ a: true, b: true, xy: false, yx: false });
  // Objects that were freed stay gone until the learner starts again.
  let gone = $state({ x: false, y: false });
  const count = $derived({ x: +links.a + +(links.yx && !gone.y), y: +links.b + +(links.xy && !gone.x) });
  const reach = $derived({ x: links.a || (links.b && links.yx), y: links.b || (links.a && links.xy) });
  const waiting = $derived((!gone.x && !reach.x) || (!gone.y && !reach.y));
  const toggles = [['a', 'a refers to X'], ['b', 'b refers to Y'], ['xy', 'X refers to Y'], ['yx', 'Y refers to X']] as const;
  function settle() { if (mode === 'count') for (let i = 0; i < 2; i++) { if (!count.x) gone.x = true; if (!count.y) gone.y = true; } }
  function toggle(k: (typeof toggles)[number][0]) { links[k] = !links[k]; settle(); }
  function collect() { if (!reach.x) gone.x = true; if (!reach.y) gone.y = true; }
  function reset() { links = { a: true, b: true, xy: false, yx: false }; gone = { x: false, y: false }; }
  /** A freed object can neither refer nor be referred to again. */
  const blocked = (k: string) => (k === 'a' && gone.x) || (k === 'b' && gone.y) || (k.length === 2 && (gone.x || gone.y)) || (k === 'a' && !links.a && !reach.x) || (k === 'b' && !links.b && !reach.y) || (k.length === 2 && (!reach.x || !reach.y));
</script>
<div class="board">
  <div class="row">{#each toggles as [k, label]}<button type="button" aria-pressed={links[k] && !blocked(k)} disabled={blocked(k)} onclick={() => toggle(k)}>{label}</button>{/each}</div>
  <div class="objects" aria-live="polite">{#each ['x', 'y'] as const as o}<div class:gone={gone[o]}><b class="paper">{o.toUpperCase()}</b>
    {#if gone[o]}<span>freed</span>{:else}<span>{mode === 'count' ? `References: ${count[o]}` : reach[o] ? 'A variable leads here' : 'No way leads here'}</span>{/if}</div>{/each}</div>
  <div class="row"><button type="button" disabled={!waiting} onclick={collect}>Run the garbage collector</button><button type="button" onclick={reset}>Start again</button></div>
  <p class="say" aria-live="polite">{#if gone.x && gone.y}Both are freed.
    {:else if waiting && links.xy && links.yx}X and Y refer to each other, but no variable leads to them. {mode === 'count' ? 'The counts never reach 0, so only the collector finds this circle.' : 'A circle does not help them. The next collection frees both.'}
    {:else if waiting}No variable leads to one of them. It stays in memory until the next collection.
    {:else if gone.x || gone.y}{mode === 'count' ? 'Its count reached 0, so it was freed at once.' : 'The collector freed what no variable leads to.'}
    {:else}Both are in use. Switch off a reference, or let X and Y refer to each other first.{/if}</p>
</div>
<style>
  .objects { display: grid; grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr)); gap: 0.6rem; }
  .objects div { display: flex; align-items: center; gap: 0.8rem; padding: 0.7rem; border: 1.5px solid var(--line); } .gone { border-style: dashed !important; color: var(--soft); } .gone .paper { opacity: 0.35; }
  .paper { padding: 0.5rem 1rem; } button:disabled { opacity: 0.45; cursor: default; }
</style>
