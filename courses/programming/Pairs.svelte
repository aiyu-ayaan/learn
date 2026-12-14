<script lang="ts">
  // Choose two values and compare them in several ways. The results come from real runs. Shared by the lessons on equality.
  let { pairs }: { pairs: { name: string; same: boolean; rows: [string, string][]; say: string }[] } = $props();
  let at = $state(0);
  const now = $derived(pairs[at]);
</script>
<div class="board">
  <p>Choose two values.</p>
  <div class="row">{#each pairs as p, i}<button type="button" class="mono" aria-pressed={at === i} onclick={() => (at = i)}>{p.name}</button>{/each}</div>
  <p class="mem" aria-live="polite">{#if now.same}<span class="paper">one</span> Both lead to the same value in memory.{:else}<span class="paper">1</span><span class="paper">2</span> Two separate values.{/if}</p>
  <dl aria-live="polite">{#each now.rows as [code, result]}<div><dt class="mono">{code}</dt><dd class="mono" class:yes={/^true$/i.test(result)}>{result}</dd></div>{/each}</dl>
  <p class="say" aria-live="polite">{now.say}</p>
</div>
<style>
  .mem { min-height: 2.6rem; display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem; } .paper { padding: 0.2rem 0.7rem; }
  dl { margin: 0; } dl div { display: grid; grid-template-columns: minmax(0, 1.6fr) minmax(0, 1fr); gap: 1rem; padding: 0.5rem 0; border-bottom: 1px solid var(--line); }
  dd { margin: 0; font-weight: 700; color: var(--soft); } .yes { color: var(--good); }
</style>
