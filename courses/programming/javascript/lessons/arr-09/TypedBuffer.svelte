<script lang="ts">
  // Interactive simulator for arr-09: one 4-byte ArrayBuffer viewed as Uint8Array and Uint16Array at the same time.
  let raw = $state([1, 2, 0, 0]);

  const views = $derived.by(() => {
    const buf = new ArrayBuffer(4);
    const u8 = new Uint8Array(buf);
    for (let i = 0; i < 4; i++) u8[i] = raw[i];
    const u16 = new Uint16Array(buf);
    return { u8: Array.from(u8), u16: Array.from(u16) };
  });

  let say = $state('Edit any byte to see both views update from the same 4 bytes.');

  function bump(index: number, delta: number) {
    const next = (raw[index] + delta + 256) % 256;
    const prev = raw[index] + delta;
    raw = raw.with(index, next);
    if (prev < 0 || prev > 255) {
      say = `Byte ${index} wrapped from ${prev} to ${next} (modulo 256). Both views read the same buffer.`;
    } else {
      say = `Byte ${index} is now ${next}. Uint16Array[${Math.floor(index / 2)}] reads ${views.u16[Math.floor(index / 2)]}.`;
    }
  }

  function reset() {
    raw = [1, 2, 0, 0];
    say = 'Reset buffer to bytes [1, 2, 0, 0].';
  }
</script>

<div class="board">
  <div class="row">
    <button type="button" onclick={() => bump(0, 1)}>byte[0] +1</button>
    <button type="button" onclick={() => bump(0, -1)}>byte[0] -1</button>
    <button type="button" onclick={() => bump(1, 1)}>byte[1] +1</button>
    <button type="button" onclick={() => bump(2, 1)}>byte[2] +1</button>
    <button type="button" onclick={reset}>Reset</button>
  </div>

  <div class="views" aria-live="polite">
    <div class="view-row">
      <span class="label mono">Uint8Array (4 x 1 byte)</span>
      <div class="cells">
        {#each views.u8 as val, i}
          <div class="cell">
            <span class="idx mono">[{i}]</span>
            <span class="paper mono">{val}</span>
          </div>
        {/each}
      </div>
    </div>

    <div class="view-row">
      <span class="label mono">Uint16Array (2 x 2 bytes)</span>
      <div class="cells">
        {#each views.u16 as val, i}
          <div class="cell wide">
            <span class="idx mono">[{i}]</span>
            <span class="paper mono">{val}</span>
          </div>
        {/each}
      </div>
    </div>
  </div>

  <p class="say" aria-live="polite">{say}</p>
</div>

<style>
  .views { display: flex; flex-direction: column; gap: 0.75rem; }
  .view-row { display: flex; flex-direction: column; gap: 0.35rem; }
  .label { font-size: 0.9rem; color: var(--soft); }
  .cells { display: grid; grid-template-columns: repeat(4, minmax(3.5rem, 1fr)); gap: 0.45rem; }
  .cell { display: flex; flex-direction: column; align-items: center; gap: 0.2rem; padding: 0.4rem; border: 1.5px solid var(--line); }
  .cell.wide { grid-column: span 2; }
  .idx { font-size: 0.8rem; color: var(--soft); }
  .paper { padding: 0.3rem 0.6rem; font-weight: 700; width: 100%; text-align: center; }
</style>
