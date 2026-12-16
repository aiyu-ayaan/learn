<script lang="ts">
  // Simulator for Go's GC target with GOGC and GOMEMLIMIT (per Go GC Guide).
  let liveMiB = $state(20);
  let gogc = $state(100);
  let memLimitMiB = $state(0); // 0 = off

  const gogcTarget = $derived(Math.round(liveMiB * (1 + gogc / 100)));
  const effectiveTarget = $derived(
    memLimitMiB > 0 ? Math.min(gogcTarget, memLimitMiB) : gogcTarget
  );
  const cappedByLimit = $derived(memLimitMiB > 0 && memLimitMiB < gogcTarget);
  const gcHeadroom = $derived(Math.max(0, effectiveTarget - liveMiB));
</script>

<div class="board">
  <div class="row" role="group" aria-label="Live heap">
    <span class="lbl">Live heap:</span>
    {#each [10, 20, 40] as mb}
      <button type="button" aria-pressed={liveMiB === mb} onclick={() => (liveMiB = mb)}>{mb} MiB</button>
    {/each}
  </div>

  <div class="row" role="group" aria-label="GOGC">
    <span class="lbl">GOGC:</span>
    {#each [50, 100, 200] as g}
      <button type="button" aria-pressed={gogc === g} onclick={() => (gogc = g)}>{g}</button>
    {/each}
  </div>

  <div class="row" role="group" aria-label="GOMEMLIMIT">
    <span class="lbl">GOMEMLIMIT:</span>
    {#each [0, 48, 64] as lim}
      <button type="button" aria-pressed={memLimitMiB === lim} onclick={() => (memLimitMiB = lim)}>
        {lim === 0 ? 'Off' : `${lim} MiB`}
      </button>
    {/each}
  </div>

  <div class="bar-wrap" aria-live="polite">
    <p class="mono facts">
      GOGC target = {gogcTarget} MiB | Next GC target = {effectiveTarget} MiB (headroom: {gcHeadroom} MiB)
    </p>
    <div class="bar" aria-hidden="true">
      <div class="paper live" style:width="{Math.min(100, (liveMiB / 120) * 100)}%">{liveMiB}M live</div>
      <div class="headroom" style:width="{Math.min(100, (gcHeadroom / 120) * 100)}%">{gcHeadroom}M</div>
    </div>
  </div>

  <p class="say" aria-live="polite">
    {#if cappedByLimit}
      GOMEMLIMIT ({memLimitMiB} MiB) is lower than the GOGC target ({gogcTarget} MiB), so GC triggers earlier to stay within the container limit.
    {:else}
      With GOGC={gogc}, the heap can grow by {gogc}% of the {liveMiB} MiB live data (to {gogcTarget} MiB) before the next GC cycle starts.
    {/if}
  </p>
</div>

<style>
  .lbl { color: var(--soft); min-width: 6.5rem; font-size: 0.9rem; }
  .facts { font-size: 0.95rem; margin-bottom: 0.5rem; }
  .bar { display: flex; height: 2.2rem; background: var(--panel); border-radius: var(--radius-s); overflow: hidden; border: 1.5px solid var(--line); }
  .live { display: grid; place-items: center; font-size: 0.82rem; white-space: nowrap; padding-inline: 0.3rem; }
  .headroom { display: grid; place-items: center; font-family: var(--code); font-size: 0.82rem; color: var(--soft); border-left: 1.5px dashed var(--line); }
</style>
