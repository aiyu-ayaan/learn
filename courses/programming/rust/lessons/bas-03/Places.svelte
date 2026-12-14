<script lang="ts">
  const kinds = [
    { word: 'let', code: 'let limit = 100;', stack: true, uses: 'read limit from the stack', say: ['The function is not running, so limit does not exist.', 'limit has a place in the frame of this call. Another call gets its own.', 'The frame is gone, and limit with it.'] },
    { word: 'const', code: 'const LIMIT: i32 = 100;', stack: false, uses: '100', say: ['LIMIT has no place of its own. The value 100 was put into the code at each use.', 'The code has the number ready. Nothing has to be looked up.', 'The code is unchanged, and so are the numbers in it.'] },
    { word: 'static', code: 'static LIMIT: i32 = 100;', stack: false, uses: 'read LIMIT at its address', say: ['LIMIT has one place. It is ready before main starts.', 'Both lines read the same place.', 'LIMIT stays until the whole program ends.'] },
  ];
  const moments = ['Before the call', 'During the call', 'After the call'];
  let at = $state(0);
  let moment = $state(1);
  const kind = $derived(kinds[at]);
</script>
<div class="board">
  <div class="row">{#each kinds as k, i}<button type="button" class="mono" aria-pressed={at === i} onclick={() => (at = i)}>{k.word}</button>{/each}</div>
  <div class="row">{#each moments as m, i}<button type="button" aria-pressed={moment === i} onclick={() => (moment = i)}>{m}</button>{/each}</div>
  <pre>{kind.code}</pre>
  <div class="areas" aria-live="polite">
    <div><h3>Code</h3><p>First use: <span class="mono" class:paper={kind.word === 'const'}>{kind.uses}</span></p><p>Second use: <span class="mono" class:paper={kind.word === 'const'}>{kind.uses}</span></p></div>
    <div><h3>Static memory</h3>{#if kind.word === 'static'}<p class="mono">LIMIT <span class="paper">100</span></p>{:else}<p class="none">Not used</p>{/if}</div>
    <div><h3>Stack</h3>{#if kind.stack && moment === 1}<p class="mono">limit <span class="paper">100</span></p>{:else}<p class="none">{kind.stack ? 'Nothing here now' : 'Not used'}</p>{/if}</div>
  </div>
  <p class="say" aria-live="polite">{kind.say[moment]}</p>
</div>
<style>
  .areas { display: grid; grid-template-columns: 1.6fr 1fr 1fr; gap: 1px; background: var(--line); border: 1px solid var(--line); }
  .areas > div { background: var(--code-bg); padding: 1rem; display: grid; gap: 0.6rem; align-content: start; min-height: 8.5rem; }
  .areas p { margin: 0 !important; }
  h3 { font-size: 1rem; }
  .none { color: var(--soft); }
  .paper { padding: 0.15rem 0.7rem; display: inline-block; }
  @media (max-width: 48rem) { .areas { grid-template-columns: minmax(0, 1fr); } .areas > div { min-height: 0; } .areas > div:first-child { min-height: 9rem; } .areas > div + div { min-height: 5.5rem; } }
</style>
