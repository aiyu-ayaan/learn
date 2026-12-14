<script lang="ts">
  // Types printed by std::any::type_name, rustc 1.100.1.
  const modes = [
    { on: 'seat', type: 'String', does: 'Moves', via: '', after: 'seat can no longer be used as a whole. Its name has moved out.', say: 'You match on the value itself, so the pattern takes the String.' },
    { on: '&seat', type: '&String', does: 'Reads', via: 'shared', after: 'seat is untouched.', say: 'You match on a reference. The pattern looks through it, and name becomes a reference too.' },
    { on: '&mut seat', type: '&mut String', does: 'Changes', via: 'mut', after: 'seat is still yours, and holds the changed name.', say: 'You match on a mutable reference. name may change the String in its place.' },
  ];
  let at = $state(1);
  const now = $derived(modes[at]);
</script>
<div class="board">
  <p>What stands after <code>=</code>?</p>
  <div class="row">{#each modes as m, i}<button type="button" class="mono" aria-pressed={at === i} onclick={() => (at = i)}>{m.on}</button>{/each}</div>
  <pre>if let Some(name) = <mark>{now.on}</mark> {'{'} … {'}'}</pre>
  <div class="two" aria-live="polite">
    <p>Type of <code>name</code><b class="mono">{now.type}</b></p>
    <p>What it does<b class={now.via}>{now.does}</b></p>
  </div>
  <p class="say" aria-live="polite">{now.say} Afterwards: {now.after}</p>
</div>
<style>
  pre { font-size: 1.1rem; white-space: pre-wrap; overflow-wrap: anywhere; }
  mark { background: none; color: inherit; font-weight: 700; border-bottom: 3px solid var(--good); }
  .two { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 1rem; max-width: 34rem; }
  .two b { display: block; font-size: 1.5rem; line-height: 1.4; }
</style>
