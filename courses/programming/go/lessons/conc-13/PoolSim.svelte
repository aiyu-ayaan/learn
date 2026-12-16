<script lang="ts">
  // Interactive worker pool simulator: fan out jobs to N workers and fan in results.
  let workersCount = $state(2);
  let jobs = $state<number[]>([1, 2, 3, 4]);
  let inFlight = $state<(number | null)[]>([null, null]);
  let results = $state<number[]>([]);
  let jobsClosed = $state(true);
  let say = $state('4 jobs queued. Step workers to pull from jobs (fan out) and write to results (fan in).');

  function setWorkers(n: number) {
    workersCount = n;
    reset();
  }

  function stepWorker(idx: number) {
    const cur = inFlight[idx];
    if (cur !== null) {
      results = [...results, cur * 2];
      inFlight = inFlight.map((v, i) => (i === idx ? null : v));
      say = `Worker ${idx + 1} sent ${cur * 2} to results.`;
      return;
    }
    if (jobs.length > 0) {
      const [next, ...rest] = jobs;
      jobs = rest;
      inFlight = inFlight.map((v, i) => (i === idx ? next : v));
      say = `Worker ${idx + 1} pulled job ${next} from jobs.`;
      return;
    }
    say = `Worker ${idx + 1} saw jobs closed and empty, so it called wg.Done() and exited.`;
  }

  function reset() {
    jobs = [1, 2, 3, 4];
    inFlight = Array.from({ length: workersCount }, () => null);
    results = [];
    jobsClosed = true;
    say = `${workersCount} workers ready. Step workers to pull from jobs and send to results.`;
  }
</script>

<div class="board">
  <div class="row" role="group" aria-label="Number of workers">
    {#each [1, 2, 3] as n}
      <button type="button" class="mono" aria-pressed={workersCount === n} onclick={() => setWorkers(n)}>{n} {n === 1 ? 'worker' : 'workers'}</button>
    {/each}
    <button type="button" onclick={reset}>Reset</button>
  </div>

  <div class="row">
    {#each inFlight as job, i}
      <button type="button" class="mono" disabled={job === null && jobs.length === 0} onclick={() => stepWorker(i)}>
        {job === null ? `W${i + 1}: pull job` : `W${i + 1}: send ${job * 2}`}
      </button>
    {/each}
  </div>

  <div class="lanes">
    <div class="lane">
      <p class="name mono">jobs ({jobsClosed ? 'closed' : 'open'})</p>
      <div class="chips">{#if jobs.length}{#each jobs as j}<span class="paper chip mono">{j}</span>{/each}{:else}<span class="empty">empty</span>{/if}</div>
    </div>
    <div class="lane">
      <p class="name mono">workers</p>
      <div class="chips">{#each inFlight as j, i}<span class="mono tag">W{i + 1}: {j === null ? 'idle' : `job ${j}`}</span>{/each}</div>
    </div>
    <div class="lane">
      <p class="name mono">results</p>
      <div class="chips">{#if results.length}{#each results as r}<span class="paper chip mono">{r}</span>{/each}{:else}<span class="empty">none yet</span>{/if}</div>
    </div>
  </div>

  <p class="say" aria-live="polite">{say}</p>
</div>

<style>
  .lanes { display: grid; gap: 0.75rem; grid-template-columns: repeat(auto-fit, minmax(11rem, 1fr)); }
  .lane { border: 1.5px solid var(--line); border-radius: var(--radius-s); padding: 0.65rem 0.9rem; display: grid; gap: 0.4rem; }
  .name { color: var(--soft); font-size: 0.85rem; }
  .chips { display: flex; flex-wrap: wrap; gap: 0.35rem; align-items: center; }
  .chip { padding: 0.15rem 0.5rem; border-radius: 4px; }
  .tag { border: 1px solid var(--line); padding: 0.15rem 0.45rem; border-radius: 4px; font-size: 0.85rem; }
  .empty { color: var(--soft); }
  button:disabled { opacity: 0.45; cursor: default; }
</style>
