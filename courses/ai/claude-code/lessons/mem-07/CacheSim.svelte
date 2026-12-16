<script lang="ts">
  // Prefix matching of the prompt cache. Sizes are illustrative: the system prompt and project context use
  // the example numbers of the context window page; a turn is 1,500 tokens.
  type Block = { id: string; label: string; size: number };
  const SYSTEM: Block = { id: 'system', label: 'System prompt', size: 4200 };
  let projectVersion = $state(1);
  let summaries = $state(0);
  let turns = $state(0);
  let model = $state('A');
  let cache = $state<{ model: string; ids: string[] }>({ model: 'A', ids: [] });
  let last = $state<{ block: Block; hit: boolean }[]>([]);
  const START = 'Press "Send a message" to make the first request. Nothing is cached yet.';
  let note = $state(START);

  const fmt = (n: number) => n.toLocaleString('en');
  function request(why: string) {
    const blocks: Block[] = [SYSTEM, { id: 'project' + projectVersion, label: 'Project context', size: 2800 }];
    if (summaries) blocks.push({ id: 'summary' + summaries, label: 'Summary', size: 1725 });
    for (let t = 1; t <= turns; t++) blocks.push({ id: 'turn' + summaries + '-' + t, label: 'Turn ' + t, size: 1500 });
    const known = cache.model === model ? cache.ids : [];
    let n = 0;
    while (n < blocks.length && n < known.length && blocks[n].id === known[n]) n++;
    last = blocks.map((block, i) => ({ block, hit: i < n }));
    cache = { model, ids: blocks.map((b) => b.id) };
    const read = blocks.slice(0, n).reduce((s, b) => s + b.size, 0);
    const all = blocks.reduce((s, b) => s + b.size, 0);
    note = why + ' ' + fmt(read) + ' of ' + fmt(all) + ' tokens were read from the cache, and ' + fmt(all - read) + ' were processed again.';
  }
  function send() { turns++; request('A new message is added at the end.'); }
  function swap() { model = model === 'A' ? 'B' : 'A'; request('The model changed, and each model has its own cache.'); }
  function compact() { summaries++; turns = 0; projectVersion++; request('/compact replaced the history with a summary, and the project context was reloaded.'); }
  function reset() { turns = 0; summaries = 0; projectVersion = 1; model = 'A'; cache = { model: 'A', ids: [] }; last = []; note = START; }
  const readTotal = $derived(last.filter((l) => l.hit).reduce((s, l) => s + l.block.size, 0));
  const total = $derived(last.reduce((s, l) => s + l.block.size, 0));
</script>
<div class="board">
  <p class="say">Model <b>{model}</b>. Each button makes one request.</p>
  <div class="row">
    <button type="button" onclick={send}>Send a message</button>
    <button type="button" onclick={swap}>Switch model</button>
    <button type="button" onclick={compact} disabled={turns === 0}>Run /compact</button>
    <button type="button" onclick={reset}>Start over</button>
  </div>
  <ol class="blocks" aria-label="The last request, from the start to the end">
    {#each last as l}
      <li class="paper" class:hit={l.hit}>
        <b>{l.block.label}</b>
        <span>{fmt(l.block.size)}</span>
        <span class="tag">{l.hit ? 'from cache' : 'processed'}</span>
      </li>
    {/each}
  </ol>
  <p class="say" aria-live="polite">{note}</p>
  {#if total}<p class="say">Read from cache: {fmt(readTotal)} of {fmt(total)}</p>{/if}
</div>
<style>
  .blocks { list-style: none; margin: 0.6rem 0; padding: 0; display: flex; flex-wrap: wrap; gap: 0.4rem; }
  .blocks li { padding: 0.4rem 0.6rem; display: grid; min-width: 6.5rem; border-bottom: 5px solid var(--line); }
  .blocks li.hit { border-bottom-color: var(--focus); }
  .tag { font-size: 0.85em; }
</style>
