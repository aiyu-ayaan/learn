<script lang="ts">
  const words = ['go', 'rust', 'c', 'zig'];
  let mode = $state<'counter' | 'set'>('counter');
  let counts = $state<Record<string, number>>({});
  let setItems = $state<Record<string, boolean>>({});
  let say = $state('Pick a word to run counts[w]++.');

  function switchMode(next: 'counter' | 'set') {
    mode = next;
    say = next === 'counter'
      ? 'Pick a word to run counts[w]++.'
      : 'Pick a word to add it to seen, or click again to delete it.';
  }

  function clickWord(w: string) {
    if (mode === 'counter') {
      const prev = counts[w] ?? 0;
      const inMap = w in counts;
      counts = { ...counts, [w]: prev + 1 };
      say = inMap
        ? `counts["${w}"] was ${prev}. Added 1 -> ${prev + 1}.`
        : `"${w}" was missing, so counts["${w}"] read 0. Added 1 -> 1.`;
    } else {
      if (setItems[w]) {
        const { [w]: _, ...rest } = setItems;
        setItems = rest;
        say = `delete(seen, "${w}") removed "${w}".`;
      } else {
        setItems = { ...setItems, [w]: true };
        say = `seen["${w}"] = struct{}{} stored "${w}" with a 0-byte value.`;
      }
    }
  }

  function reset() {
    counts = {};
    setItems = {};
    say = mode === 'counter' ? 'Cleared counts.' : 'Cleared seen.';
  }
</script>

<div class="board">
  <div class="row" role="group" aria-label="Pattern">
    <button type="button" aria-pressed={mode === 'counter'} onclick={() => switchMode('counter')}>
      Counter: map[string]int
    </button>
    <button type="button" aria-pressed={mode === 'set'} onclick={() => switchMode('set')}>
      Set: map[string]struct&#123;&#125;
    </button>
  </div>

  <div class="row">
    {#each words as w}
      <button type="button" class="mono" onclick={() => clickWord(w)}>
        {#if mode === 'counter'}counts["{w}"]++{:else}{setItems[w] ? `delete "${w}"` : `add "${w}"`}{/if}
      </button>
    {/each}
    <button type="button" onclick={reset}>Start again</button>
  </div>

  <div class="entries" aria-live="polite">
    {#if mode === 'counter'}
      {@const list = Object.entries(counts)}
      {#if list.length === 0}
        <em class="empty">map is empty (len 0)</em>
      {:else}
        {#each list as [k, v]}
          <span class="paper mono entry">"{k}": {v}</span>
        {/each}
      {/if}
    {:else}
      {@const list = Object.keys(setItems)}
      {#if list.length === 0}
        <em class="empty">set is empty (len 0)</em>
      {:else}
        {#each list as k}
          <span class="paper mono entry">"{k}": &#123;&#125;</span>
        {/each}
      {/if}
    {/if}
  </div>

  <p class="say" aria-live="polite">{say}</p>
</div>

<style>
  .entries { display: flex; flex-wrap: wrap; gap: 0.5rem; min-height: 2.5rem; align-items: center; }
  .entry { padding: 0.3rem 0.6rem; border: 1.5px solid var(--paper); font-size: 0.95rem; }
  .empty { color: var(--soft); }
</style>
