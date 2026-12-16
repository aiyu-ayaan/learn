<script lang="ts">
  interface Step {
    label: string;
    buffer: string[];
    bytes: number;
    writeReturn: string;
    paused: boolean;
    say: string;
  }

  const highWaterMark = 8;

  const steps: Step[] = [
    {
      label: 'Start',
      buffer: [],
      bytes: 0,
      writeReturn: '—',
      paused: false,
      say: 'The writable stream starts with an empty 8-byte buffer (highWaterMark = 8).',
    },
    {
      label: 'Write "abcd" (4 B)',
      buffer: ['abcd'],
      bytes: 4,
      writeReturn: 'true',
      paused: false,
      say: '4 bytes buffered out of 8. write() returns true, so the source can keep sending.',
    },
    {
      label: 'Write "efgh" (4 B)',
      buffer: ['abcd', 'efgh'],
      bytes: 8,
      writeReturn: 'false',
      paused: true,
      say: 'Buffer reached 8 / 8 (highWaterMark). write() returns false: backpressure! Pause the source.',
    },
    {
      label: 'Disk flushes 8 B',
      buffer: [],
      bytes: 0,
      writeReturn: 'drain event',
      paused: false,
      say: 'The slow writer finishes flushing the buffer and emits "drain". The source resumes.',
    },
    {
      label: 'Write "ijkl" (4 B)',
      buffer: ['ijkl'],
      bytes: 4,
      writeReturn: 'true',
      paused: false,
      say: 'Memory stays bounded at 8 bytes instead of growing without limit.',
    },
  ];

  let at = $state(0);
  const now = $derived(steps[at]);
</script>

<div class="board">
  <div class="row">
    <button type="button" onclick={() => (at = Math.max(0, at - 1))} disabled={at === 0}>
      Back
    </button>
    <button type="button" onclick={() => (at = Math.min(steps.length - 1, at + 1))} disabled={at === steps.length - 1}>
      Next
    </button>
    <button type="button" onclick={() => (at = 0)} disabled={at === 0}>
      Reset
    </button>
    <span class="mono step-count">Step {at + 1} / {steps.length}</span>
  </div>

  <div class="stream-grid" role="region" aria-label="Stream buffer simulator">
    <div class="card mono">
      <span class="label">Source</span>
      <strong>{now.paused ? 'PAUSED (waiting for drain)' : 'Reading'}</strong>
    </div>

    <div class="card mono">
      <span class="label">Writable buffer ({now.bytes} / {highWaterMark} B)</span>
      <div class="meter" aria-hidden="true">
        <div class="fill" style:width="{(now.bytes / highWaterMark) * 100}%"></div>
      </div>
      <div class="chunks">
        {#if now.buffer.length === 0}
          <span class="empty">(empty)</span>
        {:else}
          {#each now.buffer as chunk}
            <span class="paper chunk">{chunk}</span>
          {/each}
        {/if}
      </div>
    </div>

    <div class="card mono">
      <span class="label">Last signal</span>
      <strong>{now.writeReturn}</strong>
    </div>
  </div>

  <p class="say" aria-live="polite">{now.say}</p>
</div>

<style>
  .step-count {
    color: var(--soft);
    align-self: center;
    font-size: 0.9rem;
  }
  .stream-grid {
    display: grid;
    gap: 0.6rem;
  }
  .card {
    display: grid;
    gap: 0.35rem;
    padding: 0.6rem 0.8rem;
    border: 1.5px solid var(--line);
    border-radius: var(--radius-s);
    background: var(--panel);
    font-size: 0.9rem;
  }
  .label {
    color: var(--soft);
    font-size: 0.8rem;
  }
  .meter {
    height: 8px;
    background: var(--line);
    border-radius: 4px;
    overflow: hidden;
  }
  .fill {
    height: 100%;
    background: var(--good);
    transition: width 0.2s ease;
  }
  .chunks {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
    min-height: 1.8rem;
    align-items: center;
  }
  .chunk {
    padding: 0.15rem 0.5rem;
    border-radius: 4px;
    font-weight: 700;
  }
  .empty {
    color: var(--soft);
  }
</style>
