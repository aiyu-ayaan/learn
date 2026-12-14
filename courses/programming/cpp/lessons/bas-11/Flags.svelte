<script lang="ts">
  const flags = [['read', 1], ['write', 2], ['run', 4]] as const;
  let value = $state(5);
  const names = $derived(flags.filter(([, bit]) => value & bit).map(([n]) => `Perm::${n}`));
</script>
<div class="board">
  <div class="row" role="group" aria-label="Flags">{#each flags as [name, bit]}<button type="button" class="mono" aria-pressed={!!(value & bit)} onclick={() => (value ^= bit)}>{name} = {bit}</button>{/each}</div>
  <div class="bits" aria-live="polite" aria-label="The byte {value.toString(2).padStart(8, '0')}">{#each value.toString(2).padStart(8, '0') as b}<span class="mono paper" class:on={b === '1'}>{b}</span>{/each}</div>
  <pre>{`Perm p = ${names.length ? names.join(' | ') : 'Perm{}'};`}</pre>
  <p class="say" aria-live="polite">One byte holds {value}. {names.length ? `${names.length} of 3 flags ${names.length === 1 ? 'is' : 'are'} set.` : 'No flag is set.'}</p>
</div>
<style>.bits { display: flex; gap: 3px; } .bits span { padding: 0.4rem 0.6rem; } .on { font-weight: 800; box-shadow: inset 0 -4px 0 var(--good); } pre { white-space: pre-wrap; min-height: 3.2em; }</style>
