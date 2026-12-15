<script lang="ts">
  // Interactive ThreadPool simulator matching the real web_pool run with rustc 1.100.1.
  type WorkerStatus = 'idle' | 'busy' | 'stopped';
  interface Worker {
    id: number;
    status: WorkerStatus;
    job: string | null;
  }

  let senderOpen = $state(true);
  let queue = $state<string[]>([]);
  let workers = $state<Worker[]>([
    { id: 0, status: 'idle', job: null },
    { id: 1, status: 'idle', job: null },
  ]);
  let completed = $state<string[]>([]);
  let say = $state('Two workers are blocked in recv() waiting for jobs. Send GET /sleep, then GET /, to see both run at once.');

  const allStopped = $derived(workers.every((w) => w.status === 'stopped'));
  const anyBusy = $derived(workers.some((w) => w.status === 'busy'));

  function dispatch(job: string) {
    if (!senderOpen) {
      say = 'The sender was already dropped during shutdown. No new jobs can enter the channel.';
      return;
    }
    const idle = workers.find((w) => w.status === 'idle');
    if (idle) {
      idle.status = 'busy';
      idle.job = job;
      say = `Worker ${idle.id} took ${job} from the channel and started running it. The receiver mutex is already unlocked.`;
    } else {
      queue = [...queue, job];
      say = `Both workers are busy, so ${job} waits in the mpsc channel queue (${queue.length} queued).`;
    }
  }

  function finishNext() {
    const busy = workers.find((w) => w.status === 'busy');
    if (!busy || !busy.job) {
      say = senderOpen
        ? 'No worker is running a job right now. Send a request first.'
        : 'All workers have finished and exited cleanly.';
      return;
    }
    const doneJob = busy.job;
    completed = [...completed, doneJob];

    if (queue.length > 0) {
      const [next, ...rest] = queue;
      queue = rest;
      busy.job = next;
      say = `Worker ${busy.id} finished ${doneJob}, locked the receiver, and immediately took queued ${next}.`;
    } else if (!senderOpen) {
      busy.status = 'stopped';
      busy.job = null;
      say = `Worker ${busy.id} finished ${doneJob}, called recv(), got Err(_) because sender is dropped, and shut down cleanly.`;
    } else {
      busy.status = 'idle';
      busy.job = null;
      say = `Worker ${busy.id} finished ${doneJob} and returned to recv() waiting for the next job.`;
    }
  }

  function shutdown() {
    if (!senderOpen) {
      say = allStopped
        ? 'Shutdown is already complete: sender dropped and every worker joined.'
        : 'Sender is already dropped. Click Finish next job so busy workers drain their work and stop.';
      return;
    }
    senderOpen = false;
    const stoppedNow: number[] = [];
    for (const w of workers) {
      if (w.status === 'idle') {
        w.status = 'stopped';
        stoppedNow.push(w.id);
      }
    }
    if (workers.every((w) => w.status === 'stopped')) {
      say = 'Drop called self.sender.take() and dropped the sender. Every idle worker received Err(_), exited its loop, and join() returned.';
    } else {
      const note = stoppedNow.length ? `Idle Worker ${stoppedNow.join(', ')} stopped right away. ` : '';
      say = `${note}Drop closed the channel first; busy workers will finish their in-flight and queued jobs before seeing Err(_) and joining.`;
    }
  }

  function reset() {
    senderOpen = true;
    queue = [];
    workers = [
      { id: 0, status: 'idle', job: null },
      { id: 1, status: 'idle', job: null },
    ];
    completed = [];
    say = 'Reset: sender is open and both workers are waiting in recv().';
  }
</script>

<div class="board">
  <p>Drive the thread pool: send requests, finish work, and trigger <code>Drop</code> for graceful shutdown.</p>

  <div class="row" role="group" aria-label="Send requests">
    <button type="button" class="mono" onclick={() => dispatch('GET /sleep')}>Send GET /sleep</button>
    <button type="button" class="mono" onclick={() => dispatch('GET /')}>Send GET /</button>
    <button type="button" class="mono" onclick={() => dispatch('GET /missing')}>Send GET /missing</button>
  </div>
  <div class="row" role="group" aria-label="Pool controls">
    <button type="button" onclick={finishNext} disabled={!anyBusy}>Finish next job</button>
    <button type="button" aria-pressed={!senderOpen} onclick={shutdown}>Drop pool (shutdown)</button>
    <button type="button" onclick={reset}>Reset</button>
  </div>

  <div class="channel" class:closed={!senderOpen}>
    <div class="ch-head">
      <span class="mono"><b>mpsc::channel</b></span>
      <span class="badge mono">{senderOpen ? 'Sender: Some(tx)' : 'Sender: None (dropped)'}</span>
    </div>
    <div class="q-items mono">
      {#each queue as item}<span class="pill">{item}</span>{:else}<span class="soft">Queue empty</span>{/each}
    </div>
  </div>

  <div class="workers">
    {#each workers as w}
      <div class="worker" class:busy={w.status === 'busy'} class:stopped={w.status === 'stopped'}>
        <span class="mono"><b>Worker {w.id}</b></span>
        <span class="mono state">
          {#if w.status === 'idle'}Idle (blocked in recv)
          {:else if w.status === 'busy'}Running {w.job}
          {:else}Stopped (joined){/if}
        </span>
      </div>
    {/each}
  </div>

  {#if completed.length}
    <p class="done-line mono">Completed ({completed.length}): {completed.join(', ')}</p>
  {/if}

  <p class="say" aria-live="polite">{say}</p>
</div>

<style>
  .channel { background: var(--panel); border: 1.5px solid var(--line); border-radius: var(--radius-s); padding: 0.75rem; display: grid; gap: 0.5rem; }
  .channel.closed { border-color: var(--mut); }
  .ch-head { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 0.4rem; align-items: center; }
  .badge { font-size: 0.85rem; color: var(--soft); }
  .q-items { display: flex; flex-wrap: wrap; gap: 0.4rem; min-height: 1.6rem; align-items: center; }
  .pill { background: var(--raised); border: 1px solid var(--line); border-radius: 4px; padding: 0.15rem 0.5rem; font-size: 0.88rem; }
  .workers { display: grid; grid-template-columns: repeat(auto-fit, minmax(11rem, 1fr)); gap: 0.75rem; }
  .worker { background: var(--panel); border: 1.5px solid var(--line); border-radius: var(--radius-s); padding: 0.75rem; display: grid; gap: 0.35rem; min-width: 0; }
  .worker.busy { border-color: var(--owner); }
  .worker.stopped { border-color: var(--good); opacity: 0.85; }
  .state { color: var(--soft); font-size: 0.92rem; overflow-wrap: break-word; }
  .done-line { color: var(--soft); font-size: 0.9rem; overflow-wrap: anywhere; }
  .soft { color: var(--soft); font-size: 0.9rem; }
  button:disabled { opacity: 0.45; cursor: not-allowed; }
</style>
