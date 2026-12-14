<script lang="ts">
  import { cases } from './cases.ts';
  let at = $state(0);
  let picked = $state<number>();
  const now = $derived(cases[at]);
  const fix = $derived(picked === undefined ? undefined : now.fixes[picked]);
  // Changed lines are marked. A line counts as changed when the first version does not have it at the same place.
  const before = $derived(now.code.split('\n'));
  const lines = $derived((fix?.code ?? now.code).split('\n').map((text, i) => ({ text, changed: !!fix && text !== before[i] })));
</script>
<div class="board">
  <div class="line"><span>Problem</span><div class="row">{#each cases as c, i}<button type="button" aria-pressed={at === i} onclick={() => { at = i; picked = undefined; }}>{c.name}</button>{/each}</div></div>
  <div class="line"><span>Fix</span><div class="row">
    <button type="button" aria-pressed={picked === undefined} onclick={() => (picked = undefined)}>None</button>
    {#each now.fixes as f, i}<button type="button" aria-pressed={picked === i} onclick={() => (picked = i)}>{f.name}</button>{/each}
  </div></div>
  <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
  <pre tabindex="0">{#each lines as l}<span class:changed={l.changed}>{l.text || ' '}</span>{/each}</pre>
  <p class="say" aria-live="polite">
    {#if !fix}<b>Refused, {now.error}.</b> Choose a fix. Do you think it will compile?
    {:else if fix.error}<b>Still refused, {fix.error}.</b> {fix.why}
    {:else}<b>It compiles.</b> {fix.why}{/if}
  </p>
</div>
<style>
  .line { display: grid; grid-template-columns: 6rem minmax(0, 1fr); align-items: center; gap: 0.5rem; }
  .line > span { color: var(--soft); }
  pre span { display: block; width: max-content; min-width: 100%; border-left: 4px solid transparent; padding-left: 0.8rem; }
  .changed { background: var(--raised); border-left-color: var(--ink); }
  @media (max-width: 40rem) { .line { grid-template-columns: minmax(0, 1fr); } }
</style>
