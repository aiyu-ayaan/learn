<script lang="ts">
  import { actions, allowed, check, type Kind } from './loans.ts';
  let kind = $state<Kind>('shared');
  let action = $state(1);
  let usedAfter = $state(true);
  const result = $derived(check(kind, actions[action], usedAfter));
  const names = { read: 'Read', write: 'Write', own: 'Own' };
  const needs = { read: 'needs to read s', write: 'needs to change s', own: 'takes s away' };
</script>
<div class="board">
  <div class="line"><span>Loan</span><div class="row">
    <button type="button" class="mono" aria-pressed={kind === 'shared'} onclick={() => (kind = 'shared')}>&amp;s</button>
    <button type="button" class="mono" aria-pressed={kind === 'mut'} onclick={() => (kind = 'mut')}>&amp;mut s</button>
  </div></div>
  <div class="line"><span>Then</span><div class="row">
    {#each actions as a, i}<button type="button" class="mono" aria-pressed={action === i} onclick={() => (action = i)}>{a.code}</button>{/each}
  </div></div>
  <div class="line"><span>r is used</span><div class="row">
    <button type="button" aria-pressed={!usedAfter} onclick={() => (usedAfter = false)}>Before that</button>
    <button type="button" aria-pressed={usedAfter} onclick={() => (usedAfter = true)}>After that</button>
  </div></div>
  <table>
    <thead><tr><th>Program</th><th>You may do with s</th></tr></thead>
    <tbody>
      {#each result.lines as line, i}
        <tr class:loan={line.loan} class:wrong={result.at === i}>
          <td class="mono">{line.text}{#if result.at === i}<b>{result.error}</b>{/if}</td>
          <td>{#if i === 0}&nbsp;{:else}{#each ['read', 'write', 'own'] as const as p}<span class:off={!allowed(line.loan).includes(p)}>{names[p]}</span>{/each}{/if}</td>
        </tr>
      {/each}
    </tbody>
  </table>
  <p class="say" aria-live="polite">
    {#if result.error}<b>Refused, {result.error}.</b> Line {result.at! + 1} {needs[actions[action].need]}, but the loan lasts until r is used on line 4.
    {:else if usedAfter}<b>It compiles.</b> The loan is active on line 3, but it leaves reading to everyone.
    {:else}<b>It compiles.</b> r is used for the last time on line 3, so the loan is over before line 4.{/if}
  </p>
</div>
<style>
  .line { display: grid; grid-template-columns: 6rem minmax(0, 1fr); align-items: center; gap: 0.5rem; }
  .line > span { color: var(--soft); }
  table { border-collapse: collapse; width: 100%; }
  th { text-align: left; font-weight: 400; color: var(--soft); padding: 0.4rem 0.8rem; }
  td { padding: 0.5rem 0.8rem; border-left: 5px solid transparent; overflow-wrap: anywhere; }
  td + td { border-left: 0; width: 13rem; }
  .loan td:first-child { border-left-color: #7db4ff; }
  .wrong { background: var(--raised); }
  td b { display: inline-block; margin-left: 0.75rem; padding: 0 0.4rem; border: 1.5px solid currentColor; border-radius: 4px; }
  td span { margin-right: 0.8rem; font-weight: 600; } td .off { color: var(--soft); font-weight: 400; text-decoration: line-through; }
  @media (max-width: 40rem) { .line { grid-template-columns: minmax(0, 1fr); } th + th { display: none; } tr { display: block; padding-block: 0.3rem; } td, td + td { display: block; width: auto; padding-block: 0.15rem; } .loan td + td { border-left: 5px solid #7db4ff; } }
</style>
