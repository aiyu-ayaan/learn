<script lang="ts">
  // Results from real runs with rustc 1.100.1 (edition 2024, rustc -O) on Linux.
  // Step simulator matches BufWriter::with_capacity(32) writing five 9-byte lines ("row-0001\n".."row-0005\n").
  const lines = ['row-0001\\n', 'row-0002\\n', 'row-0003\\n', 'row-0004\\n', 'row-0005\\n'];
  const LINE_BYTES = 9;
  const CAP = 32;

  type Mode = 'buffered' | 'unbuffered';
  let mode = $state<Mode>('buffered');
  let writtenCount = $state(0);
  let bufLines = $state<string[]>([]);
  let osCalls = $state(0);
  let diskBytes = $state(0);
  let say = $state('Press "Write next line" to send 9 bytes ("row-0001\\n") through write_all.');

  const bufBytes = $derived(bufLines.length * LINE_BYTES);

  function reset(nextMode: Mode = mode) {
    mode = nextMode;
    writtenCount = 0;
    bufLines = [];
    osCalls = 0;
    diskBytes = 0;
    say =
      nextMode === 'buffered'
        ? 'BufWriter starts with an empty 32-byte buffer in memory. Press "Write next line".'
        : 'Unbuffered File has no user-space buffer. Every write_all goes straight to the OS.';
  }

  function writeNext() {
    if (writtenCount >= lines.length) return;
    const msg = lines[writtenCount];
    writtenCount += 1;

    if (mode === 'unbuffered') {
      osCalls += 1;
      diskBytes += LINE_BYTES;
      say = `write_all("${msg}") made OS write #${osCalls} immediately (9 bytes sent to disk).`;
      return;
    }

    if (bufBytes + LINE_BYTES > CAP) {
      const flushed = bufBytes;
      osCalls += 1;
      diskBytes += flushed;
      bufLines = [msg];
      say = `Only ${CAP - flushed} bytes were free in the 32-byte buffer, so BufWriter flushed ${flushed} bytes in OS write #${osCalls}, then stored "${msg}" (9 / 32 B) in memory.`;
    } else {
      bufLines = [...bufLines, msg];
      say = `Copied "${msg}" into the RAM buffer (${bufLines.length * LINE_BYTES} / ${CAP} B). No OS write call happened.`;
    }
  }

  function flushNow() {
    if (mode === 'unbuffered') {
      say = 'Nothing is waiting in user-space memory: every unbuffered write already went to the OS.';
      return;
    }
    if (bufBytes === 0) {
      say = 'Buffer is already empty (0 / 32 B). Nothing to flush.';
      return;
    }
    const flushed = bufBytes;
    osCalls += 1;
    diskBytes += flushed;
    bufLines = [];
    say = `flush() sent the remaining ${flushed} bytes in OS write #${osCalls}. Buffer is now 0 / ${CAP} B.`;
  }

  type ScaleKey = 'small' | 'writeln' | 'read';
  const scales: Record<
    ScaleKey,
    { label: string; rows: { way: string; calls: string; extra: string; pct: number }[]; say: string }
  > = {
    small: {
      label: '1,000 x 9 B write_all',
      rows: [
        { way: 'Unbuffered File', calls: '1,000 calls', extra: '9,000 B total', pct: 100 },
        { way: 'BufWriter (64 B)', calls: '143 calls', extra: '9,000 B total', pct: 14.3 },
        { way: 'BufWriter (512 B)', calls: '18 calls', extra: '9,000 B total', pct: 1.8 },
        { way: 'BufWriter (8,192 B default)', calls: '2 calls', extra: '9,000 B total', pct: 0.2 },
      ],
      say: 'Larger buffers batch more writes into each OS call. The default 8,192-byte BufWriter sends 9,000 bytes in 2 calls instead of 1,000.',
    },
    writeln: {
      label: '50,000 writeln! lines',
      rows: [
        { way: 'Unbuffered File', calls: '161,110 calls', extra: '70.87 ms', pct: 100 },
        { way: 'BufWriter (1,024 B)', calls: '490 calls', extra: '500,000 B', pct: 0.3 },
        { way: 'BufWriter (8,192 B default)', calls: '62 calls', extra: '1.82 ms', pct: 0.04 },
      ],
      say: 'Each writeln! formats pieces separately, causing more than 3 write calls per line on an unbuffered File. Wrapping in BufWriter cut 161,110 calls to 62 and 70.87 ms to 1.82 ms.',
    },
    read: {
      label: '50,000 lines read (500 KB)',
      rows: [
        { way: 'Unbuffered 1-byte File::read', calls: '500,001 calls', extra: '50,000 lines', pct: 100 },
        { way: 'BufReader (8,192 B) read_line', calls: '63 calls', extra: '50,000 lines', pct: 0.01 },
      ],
      say: 'Finding newlines one byte at a time calls read() once per byte plus EOF. BufReader refills an 8,192-byte buffer in 63 calls total.',
    },
  };

  let scale = $state<ScaleKey>('small');
  const nowScale = $derived(scales[scale]);
</script>

<div class="board">
  <p>Step through five 9-byte writes and watch the buffer in memory versus OS write calls.</p>
  <div class="row" role="group" aria-label="Buffering mode">
    <button type="button" aria-pressed={mode === 'buffered'} onclick={() => reset('buffered')}>BufWriter (32 B buffer)</button>
    <button type="button" aria-pressed={mode === 'unbuffered'} onclick={() => reset('unbuffered')}>Unbuffered File</button>
  </div>
  <div class="row" role="group" aria-label="Simulation controls">
    <button type="button" onclick={writeNext} disabled={writtenCount >= lines.length}>
      Write next line ({writtenCount}/{lines.length})
    </button>
    <button type="button" onclick={flushNow}>flush()</button>
    <button type="button" onclick={() => reset(mode)}>Reset</button>
  </div>

  <div class="stage">
    <div class="zone">
      <div class="zone-head">
        <span>RAM buffer ({mode === 'buffered' ? `${bufBytes} / ${CAP} B` : 'none'})</span>
        <span class="mono">write_all calls: {writtenCount}</span>
      </div>
      {#if mode === 'buffered'}
        <div class="slots" role="img" aria-label="Buffer holds {bufBytes} of {CAP} bytes">
          {#each bufLines as item}
            <span class="paper chunk">{item} (9 B)</span>
          {/each}
          {#if CAP - bufBytes > 0}
            <span class="free mono">{CAP - bufBytes} B free</span>
          {/if}
        </div>
      {:else}
        <div class="slots">
          <span class="free mono">No buffer — bypasses RAM straight to OS</span>
        </div>
      {/if}
    </div>

    <div class="zone os">
      <div class="zone-head">
        <span>OS / File</span>
        <span class="mono">OS write calls: <b>{osCalls}</b></span>
      </div>
      <p class="mono">Bytes written to file: {diskBytes} B</p>
    </div>
  </div>
  <p class="say" aria-live="polite">{say}</p>

  <hr />

  <p>Measured counts from real runs with rustc 1.100.1 on Linux:</p>
  <div class="row" role="group" aria-label="Measured run">
    {#each Object.entries(scales) as [k, v]}
      <button type="button" aria-pressed={scale === k} onclick={() => (scale = k as ScaleKey)}>{v.label}</button>
    {/each}
  </div>
  <ul class="bars" aria-live="polite">
    {#each nowScale.rows as r}
      <li>
        <div class="bar-top">
          <span class="mono">{r.way}</span>
          <span class="mono"><b>{r.calls}</b> <span class="soft">({r.extra})</span></span>
        </div>
        <div class="meter"><span style:width="{Math.max(r.pct, 1.5)}%"></span></div>
      </li>
    {/each}
  </ul>
  <p class="say" aria-live="polite">{nowScale.say}</p>
  <p class="small">Timings are from one run on one machine; call counts are deterministic for the same input and buffer size.</p>
</div>

<style>
  button:disabled { opacity: 0.45; cursor: not-allowed; }
  .stage { display: grid; gap: 0.75rem; }
  .zone { background: var(--panel); border: 1.5px solid var(--line); border-radius: var(--radius-s); padding: 0.8rem; display: grid; gap: 0.5rem; }
  .zone.os { border-color: var(--good); }
  .zone-head { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 0.4rem; font-size: 0.92rem; color: var(--soft); }
  .zone-head b { color: var(--ink); }
  .slots { display: flex; flex-wrap: wrap; gap: 0.4rem; min-height: 2.4rem; align-items: center; }
  .chunk { padding: 0.35rem 0.6rem; border-radius: 4px; font-size: 0.88rem; }
  .free { border: 1.5px dashed var(--line); border-radius: 4px; padding: 0.35rem 0.6rem; color: var(--soft); font-size: 0.88rem; }
  hr { border: 0; border-top: 1px solid var(--line); margin: 0.25rem 0; }
  .bars { list-style: none; margin: 0; padding: 0; display: grid; gap: 0.65rem; }
  .bars li { margin: 0 !important; display: grid; gap: 0.3rem; }
  .bar-top { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 0.3rem 0.8rem; font-size: 0.92rem; }
  .soft { color: var(--soft); }
  .meter { height: 0.55rem; background: var(--raised); border-radius: 3px; overflow: hidden; }
  .meter span { display: block; height: 100%; background: var(--good); border-radius: 3px; }
  .small { color: var(--soft); font-size: 0.9rem; }
</style>
