<script lang="ts">
  // Interactive prefix cache simulator showing how changing an earlier block invalidates later blocks.
  const blocks = ['tools', 'system', 'rules', 'turn1', 'turn2'];
  const scenarios = [
    { id: 'append', label: 'Append turn 2', changedAt: 4, note: 'New message at the end: tools, system, rules, and turn1 all hit the cache.' },
    { id: 'rules', label: 'Edit rules', changedAt: 2, note: 'Rules changed at index 2: tools and system hit, but rules, turn1, and turn2 miss.' },
    { id: 'time', label: 'Time in system', changedAt: 1, note: 'Putting a timestamp in system invalidates system, rules, turn1, and turn2.' },
    { id: 'tools', label: 'Edit a tool', changedAt: 0, note: 'Tools come first in the prefix: changing a tool misses every block.' },
  ] as const;

  let active = $state<(typeof scenarios)[number]['id']>('append');
  const current = $derived(scenarios.find((s) => s.id === active)!);
  const hits = $derived(current.changedAt);
  const misses = $derived(blocks.length - current.changedAt);
</script>

<div class="board">
  <div class="row" role="group" aria-label="Change to next request">
    <span>Change</span>
    {#each scenarios as s}
      <button type="button" aria-pressed={active === s.id} onclick={() => (active = s.id)}>
        {s.label}
      </button>
    {/each}
  </div>

  <ol class="prefix" aria-live="polite">
    {#each blocks as block, i}
      {@const hit = i < current.changedAt}
      <li class:hit class:miss={!hit}>
        <span class="mono name">{block}</span>
        <span class="badge">{hit ? 'HIT' : 'MISS'}</span>
      </li>
    {/each}
  </ol>

  <p class="say" aria-live="polite">
    <strong>{hits} hits, {misses} misses.</strong> {current.note}
  </p>
</div>

<style>
  .row span:first-child { color: var(--soft); }
  .prefix { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(auto-fit, minmax(5.5rem, 1fr)); gap: 0.5rem; }
  .prefix li { padding: 0.5rem 0.6rem; border-radius: 5px; border: 1px solid var(--line); display: flex; justify-content: space-between; align-items: center; gap: 0.4rem; }
  .prefix li.hit { background: var(--paper); color: var(--paper-ink); border-color: var(--paper-rule); }
  .prefix li.miss { background: var(--panel); color: var(--ink); border-style: dashed; }
  .badge { font: 700 11px var(--code); }
</style>
