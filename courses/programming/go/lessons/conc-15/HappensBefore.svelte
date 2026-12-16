<script lang="ts">
  // Drawing of the happens-before partial order across two goroutines.
  let synced = $state(true);
</script>

<div class="board">
  <div class="row" role="group" aria-label="Memory order">
    <button type="button" aria-pressed={synced} onclick={() => (synced = true)}>With close(done) / &lt;-done</button>
    <button type="button" aria-pressed={!synced} onclick={() => (synced = false)}>Without channel (data race)</button>
  </div>

  <svg viewBox="0 0 640 190" role="img" aria-label="Happens-before diagram across goroutine 1 and main">
    <defs>
      <marker id="hb-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M 0 1 L 10 5 L 0 9 z" fill="currentColor" />
      </marker>
    </defs>

    <!-- Goroutine lane -->
    <text x="20" y="34" fill="#bcbec8" font-size="13" font-family="var(--code)">goroutine</text>
    <rect x="20" y="46" width="170" height="44" rx="7" fill="#282a30" stroke="#4b4e59" stroke-width="1.5" />
    <text x="105" y="73" text-anchor="middle" fill="#f4f4f2" font-size="14" font-family="var(--code)">msg = "hello"</text>

    <line x1="190" y1="68" x2="258" y2="68" stroke="#6fd69a" stroke-width="2" marker-end="url(#hb-arrow)" />

    <rect x="266" y="46" width="170" height="44" rx="7" fill="#282a30" stroke={synced ? '#6fd69a' : '#4b4e59'} stroke-dasharray={synced ? undefined : '5 4'} stroke-width="1.5" />
    <text x="351" y="73" text-anchor="middle" fill="#f4f4f2" font-size="14" font-family="var(--code)">{synced ? 'close(done)' : 'ready = true'}</text>

    <!-- Cross-goroutine edge -->
    {#if synced}
      <line x1="351" y1="90" x2="351" y2="122" stroke="#8cbcff" stroke-width="2" marker-end="url(#hb-arrow)" />
      <text x="364" y="110" fill="#8cbcff" font-size="12" font-family="var(--text)">happens before</text>
    {:else}
      <line x1="351" y1="90" x2="351" y2="122" stroke="#c42a66" stroke-width="2" stroke-dasharray="4 4" />
      <text x="364" y="110" fill="#ffb0cc" font-size="12" font-family="var(--text)">no happens-before edge!</text>
    {/if}

    <!-- Main lane -->
    <text x="20" y="120" fill="#bcbec8" font-size="13" font-family="var(--code)">main</text>
    <rect x="266" y="128" width="170" height="44" rx="7" fill="#282a30" stroke={synced ? '#8cbcff' : '#c42a66'} stroke-width="1.5" />
    <text x="351" y="155" text-anchor="middle" fill="#f4f4f2" font-size="14" font-family="var(--code)">{synced ? '<-done' : 'for !ready {}'}</text>

    <line x1="436" y1="150" x2="468" y2="150" stroke="#6fd69a" stroke-width="2" marker-end="url(#hb-arrow)" />

    <rect x="476" y="128" width="150" height="44" rx="7" fill="#282a30" stroke="#4b4e59" stroke-width="1.5" />
    <text x="551" y="155" text-anchor="middle" fill="#f4f4f2" font-size="14" font-family="var(--code)">Println(msg)</text>
  </svg>

  <p class="say" aria-live="polite">
    {#if synced}
      msg = "hello" happens before close(done), which happens before &lt;-done, which happens before Println(msg). Transitivity guarantees main sees "hello".
    {:else}
      Without a channel, mutex, or atomic, spinning on a plain bool creates no happens-before edge. main can see ready == true and still read an empty msg (data race).
    {/if}
  </p>
</div>

<style>
  svg { width: 100%; max-width: 40rem; height: auto; display: block; }
</style>
