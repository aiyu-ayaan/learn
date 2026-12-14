<script lang="ts">
  const variants = [
    { name: 'Quit', define: 'Quit', make: 'Message::Quit', holds: [], say: 'This variant carries nothing. Its name says it all.' },
    { name: 'Move', define: 'Move { x: i32, y: i32 }', make: 'Message::Move { x: 3, y: 4 }', holds: [['x', '3'], ['y', '4']], say: 'This one has named fields, like a struct.' },
    { name: 'Write', define: 'Write(String)', make: 'Message::Write(String::from("hi"))', holds: [['0', '"hi"']], say: 'This one carries a text, like a tuple struct. It owns the String.' },
    { name: 'Color', define: 'Color(u8, u8, u8)', make: 'Message::Color(255, 200, 0)', holds: [['0', '255'], ['1', '200'], ['2', '0']], say: 'Three numbers without names. The order gives the meaning: red, green, blue.' },
  ];
  let at = $state(1);
  const now = $derived(variants[at]);
</script>
<div class="board">
  <p>Choose the variant that <code>m</code> has right now.</p>
  <div class="row">{#each variants as v, i}<button type="button" class="mono" aria-pressed={at === i} onclick={() => (at = i)}>{v.name}</button>{/each}</div>
  <pre>enum Message {'{'}{#each variants as v, i}{'\n    '}<span class:off={i !== at}>{v.define},</span>{/each}{'\n}'}</pre>
  <p class="mono make">let m = {now.make};</p>
  <div class="value" aria-live="polite">
    <b class="mono">{now.name}</b>
    {#each now.holds as [name, value]}<span><small class="mono">{name}</small><span class="paper">{value}</span></span>{:else}<span class="none">no data</span>{/each}
  </div>
  <p class="say" aria-live="polite">{now.say}</p>
</div>
<style>
  .off { color: var(--off); }
  .make { overflow-wrap: anywhere; }
  .value { display: flex; flex-wrap: wrap; gap: 0.75rem 1rem; align-items: end; min-height: 4.6rem; border-top: 1px solid var(--line); padding-top: 1rem; }
  .value b { font-size: 1.4rem; line-height: 2.6rem; min-width: 5rem; }
  .value > span:not(.none) { display: grid; }
  .value small { color: var(--soft); }
  .paper { line-height: 2.6rem; padding: 0 0.9rem; }
  .none { line-height: 2.6rem; color: var(--soft); }
</style>
