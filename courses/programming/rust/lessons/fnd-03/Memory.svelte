<script lang="ts">
  const types = [{ name: 'u8', size: 1 }, { name: 'u16', size: 2 }, { name: 'u32', size: 4 }, { name: 'u64', size: 8 }];
  const COUNT = 16;
  let type = $state(types[2]);
  let value = $state(1000);
  let address = $state(4);
  const stored = $derived(Array.from({ length: type.size }, (_, i) => Math.floor(value / 256 ** i) % 256));
  const fits = $derived(value < 256 ** type.size);
  const hex = (n: number) => `0x${(0x1000 + n).toString(16)}`;
  function choose(next: (typeof types)[number]) {
    type = next;
    // Values start at an address that is a multiple of their size.
    address -= address % type.size;
  }
</script>
<div class="board">
  <div class="row" role="group" aria-label="Type">
    {#each types as t}<button type="button" class="mono" aria-pressed={type.name === t.name} onclick={() => choose(t)}>{t.name}</button>{/each}
  </div>
  <div class="row" role="group" aria-label="Value">
    {#each [7, 200, 1000, 70000] as v}<button type="button" class="mono" aria-pressed={value === v} onclick={() => (value = v)}>{v}</button>{/each}
  </div>
  <p>Press a byte to move the value there.</p>
  <div class="memory">
    {#each { length: COUNT } as _, i}
      {@const inside = i >= address && i < address + type.size}
      <button type="button" class:paper={inside} class:first={i === address} aria-label={`Address ${hex(i)}${inside ? `, holds ${stored[i - address]}` : ''}`}
        onclick={() => (address = i - (i % type.size))}>
        <b>{inside ? stored[i - address] : ''}</b><small>{i.toString(16)}</small>
      </button>
    {/each}
  </div>
  <p class="say" aria-live="polite">
    {#if fits}<b>{value}</b> as <code>{type.name}</code> takes {type.size} {type.size === 1 ? 'byte' : 'bytes'}. Its address is <code>{hex(address)}</code>, the address of its first byte.
    {:else}<b>{value}</b> does not fit in a <code>{type.name}</code>. Only {stored.join(' ')} would be left. Rust refuses to compile this.{/if}
  </p>
</div>
<style>
  .memory { display: grid; grid-template-columns: repeat(8, minmax(0, 1fr)); gap: 2px 0; }
  .memory button { border-radius: 0; padding: 0.4rem 0; min-height: 4.4rem; display: grid; align-content: space-between; justify-items: center; border-width: 1px; font-family: var(--code); }
  .memory .paper { background: var(--paper); color: var(--paper-ink); border-color: var(--paper-rule); }
  .memory .first { box-shadow: inset 5px 0 0 var(--course); }
  .memory b { min-height: 1.5em; } small { font-size: 0.85rem; }
</style>
