<script lang="ts">
  const places = [
    {
      name: 'Browser (Chrome, Firefox, Safari)',
      engine: 'V8, SpiderMonkey, or JavaScriptCore',
      shared: ['Numbers, strings, arrays, objects', 'console.log', 'fetch, setTimeout'],
      host: ['document (the page)', 'window', 'localStorage'],
      code: "console.log(document.title);",
      say: 'A browser gives the engine the page (document) and the tab (window). Node does not have those.',
    },
    {
      name: 'Node (your terminal or a server)',
      engine: 'V8',
      shared: ['Numbers, strings, arrays, objects', 'console.log', 'fetch, setTimeout'],
      host: ['process (version, argv, exit)', 'node:fs (files on disk)', 'node:http (servers)'],
      code: "console.log(process.version);",
      say: 'Node embeds V8 and adds tools for files, arguments, and servers. A browser does not have process or node:fs.',
    },
  ];

  let at = $state(0);
  const cur = $derived(places[at]);
</script>

<div class="board">
  <div class="row">
    {#each places as p, i}
      <button type="button" class="mono" aria-pressed={at === i} onclick={() => (at = i)}>
        {i === 0 ? 'Browser' : 'Node'}
      </button>
    {/each}
  </div>

  <div class="stack">
    <div class="layer">
      <span class="lbl">Runtime</span>
      <strong>{cur.name}</strong>
    </div>
    <div class="cols">
      <div class="box">
        <span class="lbl">Same language + shared tools</span>
        <p class="eng mono">Engine: {cur.engine}</p>
        <ul>
          {#each cur.shared as item}
            <li class="mono">{item}</li>
          {/each}
        </ul>
      </div>
      <div class="box host">
        <span class="lbl">Only in this runtime</span>
        <ul>
          {#each cur.host as item}
            <li class="mono">{item}</li>
          {/each}
        </ul>
      </div>
    </div>
    <pre class="sample">{cur.code}</pre>
  </div>

  <p class="say" aria-live="polite">{cur.say}</p>
</div>

<style>
  .stack {
    display: grid;
    gap: 0.65rem;
  }
  .layer, .box {
    border: 1.5px solid var(--line);
    border-radius: var(--radius-s);
    padding: 0.7rem 0.9rem;
    background: var(--panel);
  }
  .layer {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 0.5rem;
    align-items: center;
  }
  .cols {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
    gap: 0.65rem;
  }
  .host {
    border-color: var(--good);
  }
  .lbl {
    display: block;
    color: var(--soft);
    font-size: 0.85rem;
    margin-bottom: 0.3rem;
  }
  .eng {
    font-size: 0.85rem;
    margin: 0 0 0.4rem;
  }
  ul {
    margin: 0;
    padding-left: 1.1rem;
    display: grid;
    gap: 0.25rem;
    font-size: 0.88rem;
  }
  .sample {
    margin: 0;
  }
</style>
