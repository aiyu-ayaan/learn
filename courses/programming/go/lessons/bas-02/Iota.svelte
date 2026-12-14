<script lang="ts">
  const forms = [
    { code: 'iota', names: ['A', 'B', 'C', 'D'], value: (i: number) => `${i}`, say: 'iota is the number of the line in the block, from 0.' },
    { code: 'iota + 1', names: ['Mon', 'Tue', 'Wed', 'Thu'], value: (i: number) => `${i + 1}`, say: 'Start at 1 when 0 should mean "not set".' },
    { code: 'iota * 10', names: ['Low', 'Mid', 'High', 'Max'], value: (i: number) => `${i * 10}`, say: 'Any calculation with constants is allowed.' },
    { code: '1 << iota', names: ['Read', 'Write', 'Run', 'Admin'], value: (i: number) => `${1 << i}`, say: 'Each value has one other bit set, so you can combine them in one number.' },
    { code: '1 << (10 * iota)', names: ['B', 'KB', 'MB', 'GB'], value: (i: number) => (2 ** (10 * i)).toLocaleString('en').replaceAll(',', ' '), say: 'Each line is 1024 times as large as the one before.' },
  ];
  let at = $state(0);
  let skip = $state(false);
  const now = $derived(forms[at]);
</script>
<div class="board">
  <div class="row">{#each forms as f, i}<button type="button" class="mono" aria-pressed={at === i} onclick={() => (at = i)}>{f.code}</button>{/each}</div>
  <div class="row"><button type="button" aria-pressed={skip} onclick={() => (skip = !skip)}>Skip the first line with _</button></div>
  <div class="code mono" aria-live="polite">
    <p>const (</p>
    {#each now.names as name, i}<p class="one"><span>&ensp;{skip && i === 0 ? '_' : name}{i === 0 ? ` = ${now.code}` : ''}</span><small>iota {i}</small><b class={skip && i === 0 ? 'free' : 'paper'}>{skip && i === 0 ? 'no name' : now.value(i)}</b></p>{/each}
    <p>)</p>
  </div>
  <p class="say" aria-live="polite">{now.say}{#if skip}{' '}The line with _ has no name, but it is counted.{/if}</p>
</div>
<style>
  .code { display: grid; gap: 4px; } .one { display: grid; grid-template-columns: minmax(0, 1fr) 4rem minmax(5rem, auto); gap: 0.6rem; align-items: center; max-width: 34rem; }
  small { color: var(--soft); } b { padding: 0.25rem 0.6rem; text-align: right; } .free { border: 1.5px dashed var(--line); color: var(--soft); font-weight: 400; }
</style>
