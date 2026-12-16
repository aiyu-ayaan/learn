<script lang="ts">
  interface DepMode {
    label: string;
    spec: string;
    file: string;
    matching: string[];
    pickedToday: string;
    pickedNextMonth: string;
    say: string;
  }

  const allVersions = ['2.0.9', '2.1.0', '2.1.4', '2.2.0', '3.0.0'];

  const modes: DepMode[] = [
    {
      label: '>=2.1,<3.0 (range)',
      spec: 'httpx>=2.1,<3.0',
      file: 'pyproject.toml',
      matching: ['2.1.0', '2.1.4', '2.2.0'],
      pickedToday: '2.1.4 (newest matching today)',
      pickedNextMonth: '2.2.0 (if released later)',
      say: 'A range in pyproject.toml lets your package work with new compatible releases, so two installs on different days can pick different versions.',
    },
    {
      label: '~=2.1.0 (compatible)',
      spec: 'httpx~=2.1.0',
      file: 'pyproject.toml',
      matching: ['2.1.0', '2.1.4'],
      pickedToday: '2.1.4',
      pickedNextMonth: '2.1.5 (if a patch comes out)',
      say: '~=2.1.0 means >=2.1.0,==2.1.*: it allows bug-fix patches like 2.1.4, and stops before 2.2.0.',
    },
    {
      label: '==2.1.4 (locked)',
      spec: 'httpx==2.1.4',
      file: 'lock file',
      matching: ['2.1.4'],
      pickedToday: '2.1.4',
      pickedNextMonth: '2.1.4',
      say: 'A lock file pins the exact version (and hash) of every direct and indirect dependency, so every machine installs the same bytes.',
    },
  ];

  let at = $state(0);
  const current = $derived(modes[at]);
</script>

<div class="board">
  <div class="row">
    {#each modes as mode, i}
      <button type="button" class="mono" aria-pressed={at === i} onclick={() => (at = i)}>
        {mode.label}
      </button>
    {/each}
  </div>

  <div class="grid">
    <div class="card">
      <span class="label">Where it lives</span>
      <code class="mono">{current.file}: {current.spec}</code>
    </div>
    <div class="card">
      <span class="label">Allowed from available releases</span>
      <div class="pills mono">
        {#each allVersions as v}
          <span class="pill" class:hit={current.matching.includes(v)}>{v}</span>
        {/each}
      </div>
    </div>
  </div>

  <div class="grid">
    <div class="card">
      <span class="label">Installed today</span>
      <code class="mono">{current.pickedToday}</code>
    </div>
    <div class="card">
      <span class="label">Installed next month</span>
      <code class="mono">{current.pickedNextMonth}</code>
    </div>
  </div>

  <p class="say" aria-live="polite">{current.say}</p>
</div>

<style>
  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(13rem, 1fr));
    gap: 0.65rem;
  }
  .card {
    border: 1.5px solid var(--line);
    border-radius: 6px;
    padding: 0.6rem 0.75rem;
  }
  .label {
    display: block;
    font-size: 0.8rem;
    color: var(--soft);
    margin-bottom: 0.3rem;
  }
  .pills {
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem;
  }
  .pill {
    border: 1px solid var(--line);
    border-radius: 4px;
    padding: 0.15rem 0.45rem;
    color: var(--soft);
    opacity: 0.55;
  }
  .pill.hit {
    opacity: 1;
    color: var(--ink);
    border-color: var(--ink);
    font-weight: 700;
  }
  code {
    overflow-wrap: anywhere;
  }
</style>
