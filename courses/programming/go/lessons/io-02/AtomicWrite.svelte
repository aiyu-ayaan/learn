<script lang="ts">
  // Drawing of direct write vs atomic file replacement on disk.
  type Mode = 'direct' | 'atomic';
  let mode = $state<Mode>('atomic');
  let step = $state(0);

  const directSteps = [
    {
      target: 'port=80',
      temp: null,
      say: 'Before writing: config.txt holds the previous valid configuration.',
    },
    {
      target: '(empty)',
      temp: null,
      say: 'os.WriteFile opens config.txt with O_TRUNC. The old contents are gone.',
    },
    {
      target: 'port=80\n(crash!)',
      temp: null,
      say: 'If the process crashes mid-write, config.txt is left half-written on disk.',
    },
  ];

  const atomicSteps = [
    {
      target: 'port=80',
      temp: null,
      say: 'Before writing: config.txt holds the previous valid configuration.',
    },
    {
      target: 'port=80',
      temp: 'port=8080\n',
      say: 'os.CreateTemp writes the new bytes to a hidden file in the same directory. config.txt is untouched.',
    },
    {
      target: 'port=80',
      temp: 'port=8080\n (synced)',
      say: 'tmp.Sync() flushes data to disk, then tmp.Close() closes the descriptor.',
    },
    {
      target: 'port=8080\n',
      temp: null,
      say: 'os.Rename swaps the directory entry atomically. Readers see either old or new, never half-written.',
    },
  ];

  const steps = $derived(mode === 'atomic' ? atomicSteps : directSteps);
  const current = $derived(steps[step] ?? steps[0]);

  function setMode(m: Mode) {
    mode = m;
    step = 0;
  }
</script>

<div class="board">
  <div class="row" role="group" aria-label="Write strategy">
    <button type="button" aria-pressed={mode === 'atomic'} onclick={() => setMode('atomic')}>
      Atomic replace
    </button>
    <button type="button" aria-pressed={mode === 'direct'} onclick={() => setMode('direct')}>
      Direct WriteFile + crash
    </button>
  </div>

  <div class="row" role="group" aria-label="Step">
    {#each steps as _, i}
      <button type="button" aria-pressed={step === i} onclick={() => (step = i)}>
        Step {i + 1}
      </button>
    {/each}
  </div>

  <div class="disk">
    <div class="file">
      <p class="name mono">config.txt</p>
      <pre class="mono content" class:paper={current.target !== '(empty)'}>{current.target}</pre>
    </div>
    <div class="file">
      <p class="name mono">.tmp-12345</p>
      <pre class="mono content" class:paper={current.temp !== null}>{current.temp ?? '(none)'}</pre>
    </div>
  </div>

  <p class="say" aria-live="polite">{current.say}</p>
</div>

<style>
  .disk {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(12rem, 1fr));
    gap: 0.75rem;
  }
  .file .name {
    color: var(--soft);
    font-size: 0.9rem;
    margin-bottom: 0.35rem;
  }
  .content {
    padding: 0.6rem 0.75rem;
    border: 1.5px solid var(--line);
    border-radius: var(--radius-s);
    min-height: 3.4rem;
  }
</style>
