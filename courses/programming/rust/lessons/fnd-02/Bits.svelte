<script lang="ts">
  let value = $state(72);
  const bits = $derived([7, 6, 5, 4, 3, 2, 1, 0].map((n) => ({ worth: 2 ** n, on: (value & (2 ** n)) !== 0 })));
  const signed = $derived(value > 127 ? value - 256 : value);
  const letter = $derived(value > 32 && value < 127 ? `'${String.fromCharCode(value)}'` : 'not a visible character');
  const sum = $derived(bits.filter((b) => b.on).map((b) => b.worth).join(' + ') || '0');
</script>
<div class="board">
  <p>Press a bit to switch it.</p>
  <div class="bits">
    {#each bits as bit}
      <button type="button" class:paper={bit.on} aria-pressed={bit.on} aria-label={`Bit worth ${bit.worth}`} onclick={() => (value ^= bit.worth)}>
        <b>{bit.on ? 1 : 0}</b><small>{bit.worth}</small>
      </button>
    {/each}
  </div>
  <p class="sum" aria-live="polite">{sum} = <b>{value}</b></p>
  <dl>
    <div><dt>Hexadecimal</dt><dd>0x{value.toString(16).padStart(2, '0')}</dd></div>
    <div><dt>As <code>u8</code></dt><dd>{value}</dd></div>
    <div><dt>As <code>i8</code></dt><dd>{signed}</dd></div>
    <div><dt>As a character</dt><dd>{letter}</dd></div>
  </dl>
  <div class="row">
    <button type="button" onclick={() => (value = (value + 255) % 256)}>Subtract 1</button>
    <button type="button" onclick={() => (value = (value + 1) % 256)}>Add 1</button>
    <button type="button" onclick={() => (value = 0)}>All off</button>
    <button type="button" onclick={() => (value = 255)}>All on</button>
  </div>
</div>
<style>
  .bits { display: grid; grid-template-columns: repeat(8, minmax(0, 1fr)); gap: 2px; max-width: 40rem; }
  .bits button { border-radius: 0; padding: 0.6rem 0; display: grid; justify-items: center; font-family: var(--code); border-color: var(--line); }
  .bits button.paper { background: var(--paper); color: var(--paper-ink); border-color: var(--paper); }
  .bits b { font-size: clamp(1.3rem, 5vw, 2.2rem); line-height: 1.2; }
  small { font-size: 0.85rem; }
  .sum { font-family: var(--code); font-size: 1.05rem; }
  .sum b { font-size: 1.4rem; }
  dl { margin: 0; display: grid; grid-template-columns: repeat(auto-fit, minmax(9.5rem, 1fr)); gap: 1rem; }
  dt { color: var(--soft); } dd { margin: 0; font-family: var(--code); font-size: 1.2rem; }
</style>
