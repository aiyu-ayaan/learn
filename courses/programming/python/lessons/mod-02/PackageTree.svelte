<script lang="ts">
  interface RunMode {
    cmd: string;
    activeFile: string;
    sysPath0: string;
    pkg: string;
    importLine: string;
    result: string;
    ok: boolean;
    say: string;
  }

  const modes: RunMode[] = [
    {
      cmd: 'python3 main.py',
      activeFile: 'main.py',
      sysPath0: 'project/',
      pkg: 'None',
      importLine: 'from shop import tax',
      result: '12.0',
      ok: true,
      say: 'sys.path[0] is project/, so Python finds the shop folder and loads shop/__init__.py, then shop/tax.py.',
    },
    {
      cmd: 'python3 -m shop.cart',
      activeFile: 'shop/cart.py',
      sysPath0: 'project/',
      pkg: "'shop'",
      importLine: 'from . import tax',
      result: '12.0',
      ok: true,
      say: '-m keeps project/ on sys.path[0] and sets __package__ to shop, so the relative import from . import tax finds shop/tax.py.',
    },
    {
      cmd: 'python3 shop/cart.py',
      activeFile: 'shop/cart.py',
      sysPath0: 'project/shop/',
      pkg: 'None',
      importLine: 'from . import tax',
      result: 'ImportError: attempted relative import with no known parent package',
      ok: false,
      say: 'Running a file inside a package puts project/shop/ on sys.path[0] and leaves __package__ as None, so Python does not know what . means.',
    },
  ];

  let at = $state(0);
  const current = $derived(modes[at]);
</script>

<div class="board">
  <div class="row">
    {#each modes as mode, i}
      <button type="button" class="mono" aria-pressed={at === i} onclick={() => (at = i)}>
        {mode.cmd}
      </button>
    {/each}
  </div>

  <div class="layout">
    <div class="tree card">
      <span class="label">Package tree</span>
      <ul class="mono">
        <li class="dir">project/</li>
        <li class="indent-1" class:active={current.activeFile === 'main.py'}>main.py</li>
        <li class="indent-1 dir">shop/</li>
        <li class="indent-2">__init__.py</li>
        <li class="indent-2">tax.py</li>
        <li class="indent-2" class:active={current.activeFile === 'shop/cart.py'}>cart.py</li>
      </ul>
    </div>

    <div class="info">
      <div class="card">
        <span class="label">sys.path[0]</span>
        <code class="mono">{current.sysPath0}</code>
      </div>
      <div class="card">
        <span class="label">__package__</span>
        <code class="mono">{current.pkg}</code>
      </div>
      <div class="card">
        <span class="label">Import in {current.activeFile}</span>
        <code class="mono">{current.importLine}</code>
      </div>
      <div class="card" class:bad={!current.ok}>
        <span class="label">Result</span>
        <code class="mono">{current.result}</code>
      </div>
    </div>
  </div>

  <p class="say" aria-live="polite">{current.say}</p>
</div>

<style>
  .layout {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(13rem, 1fr));
    gap: 0.75rem;
  }
  .info {
    display: grid;
    gap: 0.55rem;
  }
  .card {
    border: 1.5px solid var(--line);
    border-radius: 6px;
    padding: 0.6rem 0.75rem;
  }
  .card.bad {
    border-color: #e06c75;
  }
  .label {
    display: block;
    font-size: 0.8rem;
    color: var(--soft);
    margin-bottom: 0.2rem;
  }
  .tree ul {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 0.25rem;
  }
  .indent-1 {
    padding-left: 1rem;
  }
  .indent-2 {
    padding-left: 2rem;
  }
  .dir {
    color: var(--soft);
  }
  .active {
    color: var(--ink);
    font-weight: 700;
    text-decoration: underline;
  }
  code {
    overflow-wrap: anywhere;
  }
</style>
