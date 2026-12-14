<script lang="ts">
  // Every row was compiled with rustc 1.100.1.
  const from = [
    { name: 'crate', at: 'the root' },
    { name: 'shop', at: 'the module shop' },
    { name: 'shop::cart', at: 'the module shop::cart' },
  ];
  const to = [
    { name: 'top', tree: 'crate::top', paths: [['top()', 'crate::top()'], ['super::top()', 'crate::top()'], ['super::super::top()', 'crate::top()']] },
    { name: 'log', tree: 'crate::shop::log', paths: [['shop::log()', 'crate::shop::log()'], ['log()', 'crate::shop::log()'], ['super::log()', 'crate::shop::log()']] },
    { name: 'add', tree: 'crate::shop::cart::add', paths: [['shop::cart::add()', 'crate::shop::cart::add()'], ['cart::add()', 'crate::shop::cart::add()'], ['add()', 'crate::shop::cart::add()']] },
  ];
  let here = $state(2);
  let there = $state(0);
  const [near, far] = $derived(to[there].paths[here]);
  const ups = $derived(near.split('super').length - 1);
  const say = $derived(
    ups ? `From here, go up ${ups === 1 ? 'one level' : 'two levels'}. Each super is one step towards the root.`
    : near.includes('::') ? 'The item is further down. Name each module on the way.'
    : 'Both are in the same module, so the name is enough.');
</script>
<div class="board">
  <div class="two">
    <pre>crate{'\n'}├─ top{'\n'}└─ shop{'\n'}   ├─ log{'\n'}   └─ cart{'\n'}      └─ add</pre>
    <div class="pick">
      <div><p>You write code in</p><div class="row">{#each from as f, i}<button type="button" class="mono" aria-pressed={here === i} onclick={() => (here = i)}>{f.name}</button>{/each}</div></div>
      <div><p>You want to call</p><div class="row">{#each to as t, i}<button type="button" class="mono" aria-pressed={there === i} onclick={() => (there = i)}>{t.name}</button>{/each}</div></div>
    </div>
  </div>
  <dl aria-live="polite">
    <div><dt>From here</dt><dd class="mono">{near}</dd></div>
    <div><dt>From the root</dt><dd class="mono">{far}</dd></div>
  </dl>
  <p class="say" aria-live="polite">{say}</p>
</div>
<style>
  .two { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 2fr); gap: 1.5rem; }
  .pick { display: grid; gap: 1rem; align-content: start; }
  .pick p, dt { color: var(--soft); margin-bottom: 0.4rem; }
  dl { display: grid; gap: 0.8rem; margin: 0; border-top: 1px solid var(--line); padding-top: 1rem; }
  dd { margin: 0; font-size: 1.2rem; font-weight: 700; overflow-wrap: anywhere; }
  @media (max-width: 48rem) { .two { grid-template-columns: minmax(0, 1fr); } dd { font-size: 1.05rem; } }
</style>
