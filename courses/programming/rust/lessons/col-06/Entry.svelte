<script lang="ts">
  const words = ['the', 'tea', 'the', 'cup', 'tea', 'the'];
  // The state after each half step: find the place, then use it.
  let at = $state(0);
  const total = words.length * 2;
  const word = $derived(Math.min(at >> 1, words.length - 1));
  const found = $derived(at % 2 === 1);
  const done = $derived(at >> 1);
  const counts = $derived.by(() => { const m = new Map<string, number>(); for (const w of words.slice(0, done)) m.set(w, (m.get(w) ?? 0) + 1); return m; });
  const now = $derived(words[word]);
  const has = $derived(counts.has(now));
</script>
<div class="board">
  <p class="mono">*count.entry(word).or_insert(0) += 1;</p>
  <ol class="words">{#each words as w, i}<li class="mono" class:now={at < total && i === word} class:past={i < done}>{w}</li>{/each}</ol>
  <div class="row"><button type="button" disabled={at === 0} onclick={() => at--}>Back</button><button type="button" disabled={at === total} onclick={() => at++}>{found ? 'Use the entry' : 'Find the entry'}</button></div>
  <dl aria-live="polite">{#each [...counts] as [k, v] (k)}<div class:now={found && k === now}><dt class="mono">{k}</dt><dd class="paper">{v}</dd></div>{/each}
    {#if found && !has}<div class="now free"><dt class="mono">{now}</dt><dd>free place</dd></div>{/if}</dl>
  <p class="say" aria-live="polite">
    {#if at === total}All six words are counted. Each word was looked up once.
    {:else if found && has}<b>Occupied.</b> {now} is in the map. or_insert gives a reference to its value, {counts.get(now)}, and += 1 changes it there.
    {:else if found}<b>Vacant.</b> {now} is not in the map. or_insert stores 0 in this place and gives a reference to it. Then += 1 makes it 1.
    {:else if at === 0}The map is empty. The first word is {now}.
    {:else}Done. The next word is {now}.{/if}</p>
</div>
<style>
  .words { list-style: none; display: flex; flex-wrap: wrap; gap: 0.4rem; margin: 0; padding: 0; }
  .words li { margin: 0 !important; padding: 0.3rem 0.7rem; border-bottom: 3px solid transparent; } .words .now { border-color: var(--good); font-weight: 700; } .past { color: var(--soft); }
  dl { margin: 0; display: grid; gap: 4px; min-height: 11rem; align-content: start; }
  dl div { display: grid; grid-template-columns: 5rem auto; justify-content: start; align-items: center; gap: 0.8rem; padding: 0.4rem 0.7rem; border-left: 4px solid var(--line); } dl .now { border-left-color: var(--good); background: var(--raised); }
  dd { margin: 0; padding: 0.3rem 0.8rem; } .free dd { border: 1.5px dashed var(--soft); }
  button:disabled { opacity: 0.45; cursor: default; }
</style>
