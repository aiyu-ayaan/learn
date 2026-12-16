<script lang="ts">
  const modes = [
    {
      name: 'Unbuffered InputStream',
      layers: ['File / bytes (21 B)', 'InputStream.read()'],
      calls: '22 single-byte reads (21 bytes + 1 EOF)',
      output: '21 bytes, decoded by hand',
      say: 'Each read() asks the source for one byte at a time. On a real file, that means many system calls.',
    },
    {
      name: 'BufferedReader + InputStreamReader',
      layers: ['File / bytes (21 B)', 'InputStreamReader (UTF-8)', 'BufferedReader (8192 chars)'],
      calls: '2 bulk reads (1 for 21 bytes, 1 for EOF)',
      output: '3 lines via readLine()',
      say: 'InputStreamReader decodes UTF-8 bytes into chars. BufferedReader fills a buffer in bulk and splits on line breaks.',
    },
    {
      name: 'BufferedWriter (before flush)',
      layers: ['write("café")', 'BufferedWriter (in memory)', 'Target stream (0 B)'],
      calls: '0 writes to target yet',
      output: "'' (empty)",
      say: 'BufferedWriter holds "café" in memory until the buffer fills, flush() is called, or close() runs.',
    },
  ] as const;

  let mode = $state(0);
  const current = $derived(modes[mode]);
</script>

<div class="board">
  <div class="row" role="group" aria-label="Stream setup">
    {#each modes as item, i}
      <button type="button" aria-pressed={mode === i} onclick={() => (mode = i)}>
        {item.name}
      </button>
    {/each}
  </div>

  <div class="stack" aria-live="polite">
    {#each current.layers as layer, i}
      <div class="layer mono" class:paper={i === current.layers.length - 1}>{layer}</div>
      {#if i < current.layers.length - 1}
        <div class="sep" aria-hidden="true">↓</div>
      {/if}
    {/each}
  </div>

  <div class="stats" aria-live="polite">
    <div><span class="label">Source calls:</span> <span class="mono">{current.calls}</span></div>
    <div><span class="label">Result:</span> <span class="mono">{current.output}</span></div>
  </div>

  <p class="say" aria-live="polite">{current.say}</p>
</div>

<style>
  .stack {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 0.25rem;
  }
  .layer {
    padding: 0.35rem 0.65rem;
    border-radius: 5px;
    background: var(--raised);
    font-size: 0.88rem;
  }
  .layer.paper {
    background: #fff;
    color: #17181b;
  }
  .sep {
    padding-left: 0.9rem;
    color: var(--soft);
    font-size: 0.9rem;
  }
  .stats {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
    font-size: 0.86rem;
  }
  .label {
    color: var(--soft);
  }
</style>
