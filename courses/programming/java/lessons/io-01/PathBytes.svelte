<script lang="ts">
  const encodings = [
    {
      name: 'UTF-8',
      bytes: ['63', '61', '66', 'c3', 'a9'],
      chars: ['c', 'a', 'f', 'é'],
      note: 'Files.writeString and Files.readString use UTF-8 by default. é takes two bytes: c3 a9.',
    },
    {
      name: 'ISO-8859-1',
      bytes: ['63', '61', '66', 'c3', 'a9'],
      chars: ['c', 'a', 'f', 'Ã', '©'],
      note: 'Same five bytes, read one byte per character. c3 becomes Ã and a9 becomes ©.',
    },
    {
      name: 'US-ASCII',
      bytes: ['63', '61', '66', 'c3', 'a9'],
      chars: ['c', 'a', 'f', '?', '?'],
      note: 'US-ASCII only allows bytes 00 to 7f. Reading c3 throws MalformedInputException.',
    },
  ] as const;

  let enc = $state(0);
  const current = $derived(encodings[enc]);
</script>

<div class="board">
  <div class="path-box">
    <div class="label">Path in memory (no disk access)</div>
    <div class="segments" role="list" aria-label="Path parts">
      <span class="seg root" role="listitem">/</span>
      <span class="seg" role="listitem">tmp</span>
      <span class="seg" role="listitem">io01</span>
      <span class="seg leaf" role="listitem">notes.txt</span>
    </div>
    <div class="meta">
      <span><code>getParent()</code>: <code>/tmp/io01</code></span>
      <span><code>getFileName()</code>: <code>notes.txt</code></span>
    </div>
  </div>

  <div class="row" role="group" aria-label="Encoding">
    {#each encodings as item, i}
      <button type="button" class="mono" aria-pressed={enc === i} onclick={() => (enc = i)}>
        {item.name}
      </button>
    {/each}
  </div>

  <div class="bytes-row" aria-live="polite">
    <div>
      <div class="label">Bytes on disk</div>
      <div class="cells">
        {#each current.bytes as b, i}
          <span class="cell mono" class:hi={i >= 3}>{b}</span>
        {/each}
      </div>
    </div>
    <div class="arrow" aria-hidden="true">→</div>
    <div>
      <div class="label">Characters in String</div>
      <div class="cells">
        {#each current.chars as ch, i}
          <span class="cell paper mono" class:err={enc === 2 && i >= 3}>{ch}</span>
        {/each}
      </div>
    </div>
  </div>

  <p class="say" aria-live="polite">{current.note}</p>
</div>

<style>
  .path-box {
    display: flex;
    flex-direction: column;
    gap: 0.45rem;
    padding: 0.7rem 0.85rem;
    border-radius: 6px;
    background: var(--panel);
  }
  .label {
    font-size: 0.8rem;
    color: var(--soft);
  }
  .segments {
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem;
    align-items: center;
  }
  .seg {
    font-family: var(--mono);
    font-size: 0.88rem;
    padding: 0.2rem 0.5rem;
    border-radius: 4px;
    background: var(--raised);
  }
  .seg.leaf {
    outline: 1px solid var(--good);
  }
  .meta {
    display: flex;
    flex-wrap: wrap;
    gap: 1rem;
    font-size: 0.82rem;
    color: var(--soft);
  }
  .bytes-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.8rem;
  }
  .cells {
    display: flex;
    flex-wrap: wrap;
    gap: 0.3rem;
    margin-top: 0.25rem;
  }
  .cell {
    padding: 0.25rem 0.45rem;
    border-radius: 4px;
    background: var(--raised);
    font-size: 0.88rem;
  }
  .cell.paper {
    background: #fff;
    color: #17181b;
  }
  .cell.hi {
    outline: 1px solid var(--focus);
  }
  .cell.err {
    outline: 2px solid #e06c75;
  }
  .arrow {
    font-size: 1.1rem;
    color: var(--soft);
    padding-top: 1.1rem;
  }
</style>
