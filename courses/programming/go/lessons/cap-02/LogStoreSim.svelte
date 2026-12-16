<script lang="ts">
  // Append-only log + in-memory index simulator for cap-02.
  interface LogEntry {
    line: string;
    note: string;
  }

  let log = $state<LogEntry[]>([
    { line: '{"k":"a","v":"1"}', note: 'Put a=1' },
  ]);
  let index = $state<Record<string, string>>({ a: '1' });
  let say = $state('Open replayed 1 log line into the in-memory map.');

  function put(k: string, v: string) {
    log = [...log, { line: `{"k":"${k}","v":"${v}"}`, note: `Put ${k}=${v}` }];
    index = { ...index, [k]: v };
    say = `Put(${k}, ${v}) took the write lock, appended one JSON line to the log, and updated index["${k}"].`;
  }

  function del(k: string) {
    log = [...log, { line: `{"k":"${k}","del":true}`, note: `Delete ${k}` }];
    const next = { ...index };
    delete next[k];
    index = next;
    say = `Delete(${k}) appended a tombstone line and removed "${k}" from the map. Old lines stay in the log until compaction.`;
  }

  function replay() {
    const next: Record<string, string> = {};
    for (const entry of log) {
      const parsed = JSON.parse(entry.line);
      if (parsed.del) delete next[parsed.k];
      else next[parsed.k] = parsed.v;
    }
    index = next;
    say = `Replayed ${log.length} log lines from disk to rebuild the in-memory map.`;
  }

  function reset() {
    log = [{ line: '{"k":"a","v":"1"}', note: 'Put a=1' }];
    index = { a: '1' };
    say = 'Reset to a fresh store with one entry.';
  }
</script>

<div class="board">
  <div class="row" role="group" aria-label="Store operations">
    <button type="button" class="mono" onclick={() => put('a', '2')}>Put("a", "2")</button>
    <button type="button" class="mono" onclick={() => put('b', 'ok')}>Put("b", "ok")</button>
    <button type="button" class="mono" onclick={() => del('a')}>Delete("a")</button>
    <button type="button" onclick={replay}>Reopen &amp; replay</button>
    <button type="button" onclick={reset}>Reset</button>
  </div>

  <div class="cols">
    <div class="panel">
      <p class="hdr">Append-only log (disk)</p>
      {#each log as item, i}
        <div class="mono row-item">{i + 1}. {item.line}</div>
      {/each}
    </div>
    <div class="panel">
      <p class="hdr">In-memory index (map[string]string)</p>
      {#if Object.keys(index).length === 0}
        <p class="empty mono">(empty)</p>
      {:else}
        {#each Object.entries(index) as [k, v]}
          <div class="paper mono kv">{k} -&gt; {v}</div>
        {/each}
      {/if}
    </div>
  </div>

  <p class="say" aria-live="polite">{say}</p>
</div>

<style>
  .cols { display: grid; gap: 1rem; grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr)); }
  .panel { border: 1.5px solid var(--line); border-radius: var(--radius-s); padding: 0.85rem; display: grid; gap: 0.4rem; align-content: start; }
  .hdr { color: var(--soft); font-size: 0.85rem; margin-bottom: 0.25rem; }
  .row-item { font-size: 0.85rem; color: var(--ink); }
  .kv { padding: 0.25rem 0.55rem; border-radius: 4px; font-size: 0.88rem; }
  .empty { color: var(--off); font-size: 0.88rem; }
</style>
