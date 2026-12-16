<script lang="ts">
  interface LayoutPart {
    name: string;
    highlight: 'src' | 'tests' | 'pyproject';
    role: string;
    snippet: string;
    say: string;
  }

  const parts: LayoutPart[] = [
    {
      name: 'src/ layout',
      highlight: 'src',
      role: 'Holds the importable package inside src/greeter/',
      snippet: 'src/greeter/\n  __init__.py\n  cli.py',
      say: 'Keeping the package under src/ means Python cannot accidentally import an uninstalled copy from the repo root.',
    },
    {
      name: 'tests/',
      highlight: 'tests',
      role: 'Sits outside the package so tests check what users install',
      snippet: 'tests/\n  test_cli.py',
      say: 'Tests live beside src/, not inside it, so packaging does not ship your test files to users.',
    },
    {
      name: 'pyproject.toml',
      highlight: 'pyproject',
      role: 'Declares package name, version, dependencies, and CLI entry points',
      snippet: '[project]\nname = "greeter"\nversion = "0.1.0"\n\n[project.scripts]\ngreeter = "greeter.cli:main"',
      say: '[project.scripts] tells the installer to create a greeter command that calls main() in greeter.cli.',
    },
  ];

  let at = $state(0);
  const current = $derived(parts[at]);
</script>

<div class="board">
  <div class="row">
    {#each parts as part, i}
      <button type="button" class="mono" aria-pressed={at === i} onclick={() => (at = i)}>
        {part.name}
      </button>
    {/each}
  </div>

  <div class="layout">
    <div class="tree card">
      <span class="label">Repository layout</span>
      <ul class="mono">
        <li class="dir">myproj/</li>
        <li class="indent-1" class:active={current.highlight === 'pyproject'}>pyproject.toml</li>
        <li class="indent-1 dir" class:active={current.highlight === 'src'}>src/</li>
        <li class="indent-2 dir" class:active={current.highlight === 'src'}>greeter/</li>
        <li class="indent-3" class:active={current.highlight === 'src'}>__init__.py</li>
        <li class="indent-3" class:active={current.highlight === 'src'}>cli.py</li>
        <li class="indent-1 dir" class:active={current.highlight === 'tests'}>tests/</li>
        <li class="indent-2" class:active={current.highlight === 'tests'}>test_cli.py</li>
      </ul>
    </div>

    <div class="info">
      <div class="card">
        <span class="label">Role</span>
        <p>{current.role}</p>
      </div>
      <div class="card">
        <span class="label">Inside</span>
        <pre class="mono">{current.snippet}</pre>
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
  .card p,
  .card pre {
    margin: 0;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
  }
  .label {
    display: block;
    font-size: 0.8rem;
    color: var(--soft);
    margin-bottom: 0.25rem;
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
  .indent-3 {
    padding-left: 3rem;
  }
  .dir {
    color: var(--soft);
  }
  .active {
    color: var(--ink);
    font-weight: 700;
    text-decoration: underline;
  }
</style>
