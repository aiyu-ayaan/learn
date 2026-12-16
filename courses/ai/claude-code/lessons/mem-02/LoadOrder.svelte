<script lang="ts">
  // Which CLAUDE.md files load, and when. The rules come from the memory page of the documentation.
  const files = [
    { path: 'shop/CLAUDE.md', dir: 0 },
    { path: 'shop/api/CLAUDE.md', dir: 1 },
    { path: 'shop/api/CLAUDE.local.md', dir: 1 },
    { path: 'shop/api/tests/CLAUDE.md', dir: 2 },
  ];
  const starts = ['shop', 'shop/api'];
  let start = $state(1);
  let touched = $state(false);

  const atLaunch = $derived(files.filter((f) => f.dir <= start));
  function when(f: { dir: number }) {
    if (f.dir <= start) return 'loaded at launch';
    return touched ? 'loaded after Claude read a file in tests/' : 'not loaded yet';
  }
</script>
<div class="board">
  <p class="say">Start Claude Code in:</p>
  <div class="row" role="group" aria-label="Start directory">
    {#each starts as s, i}<button type="button" aria-pressed={start === i} onclick={() => { start = i; touched = false; }}>{s}/</button>{/each}
  </div>
  <p class="say">Then:</p>
  <div class="row">
    <button type="button" aria-pressed={touched} onclick={() => (touched = !touched)}>Claude reads a file in shop/api/tests/</button>
  </div>
  <ul class="files" aria-live="polite">
    {#each files as f}
      {@const s = when(f)}
      <li class="paper" class:on={s !== 'not loaded yet'}><code>{f.path}</code> <span>{s}</span></li>
    {/each}
  </ul>
  <p class="say">At launch, in this order: {atLaunch.map((f) => f.path).join(', ')}.</p>
</div>
<style>
  .files { list-style: none; margin: 0.6rem 0; padding: 0; display: grid; gap: 0.4rem; }
  .files li { padding: 0.45rem 0.7rem; opacity: 0.55; display: flex; flex-wrap: wrap; gap: 0.2rem 0.8rem; justify-content: space-between; }
  .files li.on { opacity: 1; border-left: 4px solid var(--focus); }
  .files code { overflow-wrap: anywhere; }
</style>
