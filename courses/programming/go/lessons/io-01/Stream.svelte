<script lang="ts">
  // Simulates copying bytes through io.LimitReader and bufio.NewWriter(dst).
  const source = 'hello, world from a stream';
  let useLimit = $state(true);
  let limit = 12;
  let pos = $state(0);
  let buf = $state('');
  let dst = $state('');
  let bufSize = 8;
  let say = $state('Step through the stream: read a chunk, or flush the buffer to the destination.');

  const effectiveSource = $derived(useLimit ? source.slice(0, limit) : source);
  const done = $derived(pos >= effectiveSource.length);

  function reset() {
    pos = 0;
    buf = '';
    dst = '';
    say = 'Reset. Nothing has been read or written yet.';
  }

  function toggleLimit() {
    useLimit = !useLimit;
    reset();
  }

  function stepCopy() {
    if (done) return;
    const chunk = effectiveSource.slice(pos, pos + 4);
    pos += chunk.length;
    buf += chunk;
    if (buf.length >= bufSize) {
      const flushed = buf.slice(0, bufSize);
      buf = buf.slice(bufSize);
      dst += flushed;
      say = `Read ${chunk.length} bytes. The 8-byte buffer filled up, so it flushed "${flushed}" to dst.`;
    } else {
      say = `Read ${chunk.length} bytes ("${chunk}") into the buffer. dst has not seen them yet.`;
    }
  }

  function flush() {
    if (!buf.length) {
      say = 'The buffer is empty. Nothing to flush.';
      return;
    }
    const flushed = buf;
    dst += flushed;
    buf = '';
    say = `Flush() wrote the remaining "${flushed}" from the buffer to dst.`;
  }
</script>

<div class="board">
  <div class="row" role="group" aria-label="Pipeline options">
    <button type="button" class="mono" aria-pressed={useLimit} onclick={toggleLimit}>
      io.LimitReader(r, 12): {useLimit ? 'on' : 'off'}
    </button>
    <button type="button" onclick={stepCopy} disabled={done}>Read 4 bytes</button>
    <button type="button" onclick={flush} disabled={!buf.length}>Flush()</button>
    <button type="button" onclick={reset}>Reset</button>
  </div>

  <div class="stages">
    <div class="stage">
      <p class="label">Source ({effectiveSource.length - pos} bytes left)</p>
      <p class="mono box">{effectiveSource.slice(pos) || '(EOF)'}</p>
    </div>
    <div class="stage">
      <p class="label">bufio.Writer buffer ({buf.length}/{bufSize} bytes)</p>
      <p class="mono box" class:paper={buf.length > 0}>{buf || '(empty)'}</p>
    </div>
    <div class="stage">
      <p class="label">Destination dst ({dst.length} bytes)</p>
      <p class="mono box" class:paper={dst.length > 0}>{dst || '(empty)'}</p>
    </div>
  </div>

  <p class="say" aria-live="polite">{say}</p>
</div>

<style>
  .stages {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(12rem, 1fr));
    gap: 0.75rem;
  }
  .stage .label {
    color: var(--soft);
    font-size: 0.9rem;
    margin-bottom: 0.35rem;
  }
  .box {
    padding: 0.6rem 0.75rem;
    border: 1.5px solid var(--line);
    border-radius: var(--radius-s);
    min-height: 2.7rem;
    overflow-wrap: anywhere;
  }
  button:disabled {
    opacity: 0.45;
    cursor: default;
  }
</style>
