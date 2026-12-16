<script lang="ts">
  const sampleKeys = ['ada', 'bob', 'cal', 'dan', 'eva', 'fay', 'gus', 'hal', 'ivy', 'jay', 'kim', 'leo', 'mia', 'noa'];
  // Simple deterministic hash so learners see the same key always land in the same hash, then re-bucket on growth.
  function hashKey(k: string): number {
    let h = 2166136261;
    for (let i = 0; i < k.length; i++) {
      h ^= k.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  let bucketCount = $state(2);
  let inserted = $state<string[]>(['ada', 'bob', 'cal']);
  let lastAction = $state('Started with 2 buckets (8 slots each) and 3 keys.');
  let rangeOrder = $state<string[]>([]);

  const buckets = $derived.by(() => {
    const out: { key: string; hash: number }[][] = Array.from({ length: bucketCount }, () => []);
    for (const k of inserted) {
      const h = hashKey(k);
      out[h % bucketCount].push({ key: k, hash: h });
    }
    return out;
  });

  function insertNext() {
    if (inserted.length >= sampleKeys.length) return;
    const next = sampleKeys[inserted.length];
    const nextList = [...inserted, next];
    // Grow when average load exceeds ~4.5 per bucket in this small demo so learners see growth early.
    if (nextList.length > bucketCount * 4 && bucketCount < 8) {
      bucketCount *= 2;
      lastAction = `Inserted "${next}". Load grew too high, so the map doubled to ${bucketCount} buckets and moved every key.`;
    } else {
      const b = hashKey(next) % bucketCount;
      lastAction = `Hashed "${next}" -> bucket ${b}.`;
    }
    inserted = nextList;
    rangeOrder = [];
  }

  function runRange() {
    if (!inserted.length) return;
    const startBucket = Math.floor(Math.random() * bucketCount);
    const out: string[] = [];
    for (let offset = 0; offset < bucketCount; offset++) {
      const b = buckets[(startBucket + offset) % bucketCount];
      const startSlot = b.length ? Math.floor(Math.random() * b.length) : 0;
      for (let s = 0; s < b.length; s++) {
        out.push(b[(startSlot + s) % b.length].key);
      }
    }
    rangeOrder = out;
    lastAction = `range started at bucket ${startBucket} and visited ${out.length} keys.`;
  }

  function reset() {
    bucketCount = 2;
    inserted = ['ada', 'bob', 'cal'];
    rangeOrder = [];
    lastAction = 'Reset to 2 buckets and 3 keys.';
  }
</script>

<div class="board">
  <div class="row">
    <button type="button" disabled={inserted.length >= sampleKeys.length} onclick={insertNext}>
      Insert "{sampleKeys[inserted.length] ?? 'done'}"
    </button>
    <button type="button" onclick={runRange}>Run range</button>
    <button type="button" onclick={reset}>Start again</button>
  </div>

  <p class="mono facts" aria-live="polite">
    keys: {inserted.length}, buckets: {bucketCount}
  </p>

  <div class="buckets">
    {#each buckets as b, i}
      <div class="bucket">
        <p class="mono bhead">bucket {i}</p>
        <div class="slots">
          {#each b as entry}
            <span class="paper slot mono" title="hash {entry.hash.toString(16)}">{entry.key}</span>
          {/each}
          {#if b.length === 0}
            <em class="empty">empty</em>
          {/if}
        </div>
      </div>
    {/each}
  </div>

  {#if rangeOrder.length > 0}
    <p class="mono range-out" aria-live="polite">range order: {rangeOrder.join(' ')}</p>
  {/if}

  <p class="say" aria-live="polite">{lastAction}</p>
</div>

<style>
  .facts { font-size: 1.05rem; }
  .buckets { display: grid; grid-template-columns: repeat(auto-fit, minmax(11rem, 1fr)); gap: 0.75rem; }
  .bucket { border: 1.5px solid var(--line); padding: 0.6rem; border-radius: 4px; }
  .bhead { color: var(--soft); font-size: 0.85rem; margin-bottom: 0.4rem; }
  .slots { display: flex; flex-wrap: wrap; gap: 0.35rem; min-height: 2rem; align-items: center; }
  .slot { padding: 0.2rem 0.5rem; font-size: 0.9rem; border: 1.5px solid var(--paper); }
  .empty { color: var(--soft); font-size: 0.85rem; }
  .range-out { padding: 0.5rem 0.75rem; background: var(--raised); border-radius: 4px; }
  button:disabled { opacity: 0.45; cursor: default; }
</style>
