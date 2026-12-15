<script lang="ts">
  // Results from real runs with rustc 1.100.1 (edition 2024) and tokio 1.54.1.
  interface Scenario {
    id: string;
    label: string;
    what: string;
    branchA: { name: string; status: string; good?: boolean; warn?: boolean };
    branchB: { name: string; status: string; good?: boolean; warn?: boolean };
    output: string;
    say: string;
  }

  const scenarios: Scenario[] = [
    {
      id: 'select-drop',
      label: 'select! drop',
      what: 'tokio::select! races sleep(15ms) against slow_work() holding Guard("slow_work").',
      branchA: { name: 'sleep(15ms)', status: 'Won the race', good: true },
      branchB: { name: 'slow_work()', status: 'Dropped at .await; Guard::drop ran', warn: true },
      output: 'dropped: slow_work\ntimer won',
      say: 'The losing future is dropped synchronously at its current .await point before the winning branch body prints. Drop runs, and the rest of slow_work never executes.',
    },
    {
      id: 'detach',
      label: 'drop(JoinHandle)',
      what: 'A spawned task sleeps 20ms and prints; the caller calls drop(handle) right away.',
      branchA: { name: 'caller', status: 'Dropped JoinHandle' },
      branchB: { name: 'spawned task', status: 'Detached — still running!', warn: true },
      output: 'detached task still ran',
      say: 'Dropping a JoinHandle detaches the task instead of cancelling it. The runtime keeps polling it in the background unless you call handle.abort().',
    },
    {
      id: 'joinset',
      label: 'drop(JoinSet)',
      what: 'A task holding Guard("joinset_task") is spawned into a JoinSet, then drop(set) runs.',
      branchA: { name: 'caller', status: 'Dropped JoinSet', good: true },
      branchB: { name: 'joinset_task', status: 'Aborted; Guard::drop ran', good: true },
      output: 'dropped: joinset_task\nafter joinset drop',
      say: 'JoinSet provides structured concurrency: when the set drops, it aborts every task still inside it so background work does not outlive its owner.',
    },
    {
      id: 'read-line',
      label: 'read_line (unsafe)',
      what: 'Writer sends "hel", then rx sends "ping", then writer sends "lo\\n" into a select! loop calling read_line.',
      branchA: { name: 'rx.recv()', status: 'Won "ping" mid-line' },
      branchB: { name: 'read_line(&mut line)', status: 'Dropped with "hel" inside — LOST', warn: true },
      output: 'read_line events: ["msg: ping", "line(3): \\"lo\\\\n\\""]',
      say: 'read_line is NOT cancel safe. It already consumed "hel" into its local buffer before yielding for the newline; when rx.recv() won, dropping the future threw "hel" away.',
    },
    {
      id: 'read-buf',
      label: 'read_buf (safe)',
      what: 'Same wire bytes ("hel", then "ping", then "lo\\n"), using read_buf(&mut acc) into a buffer outside the loop.',
      branchA: { name: 'rx.recv()', status: 'Handled "ping" cleanly', good: true },
      branchB: { name: 'read_buf(&mut acc)', status: 'Cancel safe — kept "hel" + "lo\\n"', good: true },
      output: 'read_buf events: ["chunk(3): \\"hel\\"", "msg: ping", "chunk(3): \\"hello\\\\n\\""]',
      say: 'read_buf is cancel safe: either it appends bytes to acc and returns Ready immediately, or it returns Pending without consuming anything. No byte is lost.',
    },
  ];

  let at = $state(0);
  const now = $derived(scenarios[at]);
</script>

<div class="board">
  <p>Choose a cancellation case from real <span class="mono">tokio 1.54.1</span> runs.</p>
  <div class="row" role="group" aria-label="Cancellation scenario">
    {#each scenarios as s, i}
      <button type="button" class="mono" aria-pressed={at === i} onclick={() => (at = i)}>{s.label}</button>
    {/each}
  </div>

  <p class="what">{now.what}</p>

  <div class="lanes" role="group" aria-label="Task states">
    <div class="lane" class:good={now.branchA.good} class:warn={now.branchA.warn}>
      <span class="tag mono">{now.branchA.name}</span>
      <span>{now.branchA.status}</span>
    </div>
    <div class="lane" class:good={now.branchB.good} class:warn={now.branchB.warn}>
      <span class="tag mono">{now.branchB.name}</span>
      <span>{now.branchB.status}</span>
    </div>
  </div>

  <div class="out">
    <span class="tag">Program output</span>
    <pre>{now.output}</pre>
  </div>

  <p class="say" aria-live="polite">{now.say}</p>
</div>

<style>
  .what { color: var(--soft); font-size: 0.95rem; }
  .lanes { display: grid; grid-template-columns: repeat(auto-fit, minmax(13rem, 1fr)); gap: 0.65rem; }
  .lane { background: var(--panel); border: 1.5px solid var(--line); border-radius: var(--radius-s); padding: 0.7rem 0.85rem; display: grid; gap: 0.25rem; min-width: 0; }
  .lane.good { border-color: var(--good); }
  .lane.warn { border-color: var(--owner); }
  .tag { font-size: 0.82rem; color: var(--soft); }
  .out { background: var(--panel); border: 1px solid var(--line); border-radius: var(--radius-s); padding: 0.7rem 0.85rem; display: grid; gap: 0.3rem; min-width: 0; }
  pre { font-size: 0.9rem; line-height: 1.5; white-space: pre-wrap; overflow-wrap: anywhere; }
</style>
