<script lang="ts">
  // Interactive G-M-P scheduler simulator: Goroutines (G), OS Threads (M), Processors (P).
  let maxProcs = $state(2);
  let blockedOnSyscall = $state(false);
  let say = $state('GOMAXPROCS = 2: two P slots run two goroutines at the same time; G3 and G4 wait in local/global queues.');

  function setProcs(p: number) {
    maxProcs = p;
    blockedOnSyscall = false;
    say = p === 1
      ? 'GOMAXPROCS = 1: only 1 P exists, so goroutines take turns on one OS thread (concurrent, not parallel).'
      : 'GOMAXPROCS = 2: two P slots can run G1 and G2 in parallel on two CPU cores.';
  }

  function toggleSyscall() {
    blockedOnSyscall = !blockedOnSyscall;
    say = blockedOnSyscall
      ? 'G1 made a blocking syscall on M1! The scheduler detaches P1 from M1 and pairs P1 with M3 so G3 can keep running.'
      : 'G1 returned from its syscall and re-entered a run queue.';
  }
</script>

<div class="board">
  <div class="row" role="group" aria-label="GOMAXPROCS">
    <button type="button" class="mono" aria-pressed={maxProcs === 1} onclick={() => setProcs(1)}>GOMAXPROCS=1</button>
    <button type="button" class="mono" aria-pressed={maxProcs === 2} onclick={() => setProcs(2)}>GOMAXPROCS=2</button>
    <button type="button" aria-pressed={blockedOnSyscall} onclick={toggleSyscall}>
      {blockedOnSyscall ? 'Finish G1 syscall' : 'G1 blocks in syscall'}
    </button>
  </div>

  <div class="grid">
    <div class="box">
      <p class="name mono">P1 (Processor 1)</p>
      <p class="mono" aria-live="polite">
        {#if blockedOnSyscall}handed off to M3 -> running G3 (G1 waiting on M1){:else}on M1 -> running G1{/if}
      </p>
    </div>
    {#if maxProcs === 2}
      <div class="box">
        <p class="name mono">P2 (Processor 2)</p>
        <p class="mono" aria-live="polite">on M2 -> running G2</p>
      </div>
    {/if}
    <div class="box">
      <p class="name mono">Runnable queue</p>
      <p class="mono" aria-live="polite">
        {#if maxProcs === 1}
          {blockedOnSyscall ? 'G2, G4' : 'G2, G3, G4'}
        {:else}
          {blockedOnSyscall ? 'G4' : 'G3, G4'}
        {/if}
      </p>
    </div>
  </div>

  <p class="say" aria-live="polite">{say}</p>
</div>

<style>
  .grid { display: grid; gap: 0.75rem; grid-template-columns: repeat(auto-fit, minmax(12rem, 1fr)); }
  .box { border: 1.5px solid var(--line); border-radius: var(--radius-s); padding: 0.75rem 1rem; display: grid; gap: 0.35rem; }
  .name { color: var(--soft); font-size: 0.85rem; }
</style>
