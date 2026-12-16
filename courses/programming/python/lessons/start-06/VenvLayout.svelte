<script lang="ts">
  const views = [
    {
      label: 'Global Python',
      say: 'Without a venv, packages go into one shared global folder. Two projects needing different versions collide.',
      active: 'global',
      prefix: '/usr/bin/python3',
      pkgs: 'shared site-packages (conflict risk)',
    },
    {
      label: 'Project A (.venv)',
      say: 'python3 -m venv .venv creates an isolated folder for Project A with its own python and site-packages.',
      active: 'a',
      prefix: 'project-a/.venv',
      pkgs: 'httpx==0.27  (isolated)',
    },
    {
      label: 'Project B (.venv)',
      say: 'Project B has its own .venv and pyproject.toml, so it can use a completely different package version.',
      active: 'b',
      prefix: 'project-b/.venv',
      pkgs: 'httpx==0.28  (isolated)',
    },
  ];

  let step = $state(0);
  const current = $derived(views[step]);
</script>

<div class="board">
  <div class="row">
    {#each views as v, i}
      <button type="button" aria-pressed={step === i} onclick={() => (step = i)}>
        {v.label}
      </button>
    {/each}
  </div>

  <svg viewBox="0 0 560 165" width="100%" role="img" aria-label={current.say}>
    <rect x="16" y="16" width="164" height="132" rx="5" class={current.active === 'global' ? 'paper-box' : 'box'} />
    <text x="28" y="38" class={current.active === 'global' ? 'paper-code' : 'code'}>Global Python</text>
    <text x="28" y="58" class={current.active === 'global' ? 'paper-sub' : 'hdr'}>std library</text>
    <text x="28" y="76" class={current.active === 'global' ? 'paper-sub' : 'hdr'}>base interpreter</text>

    <rect x="196" y="16" width="166" height="132" rx="5" class={current.active === 'a' ? 'paper-box' : 'box'} />
    <text x="208" y="38" class={current.active === 'a' ? 'paper-code' : 'code'}>project-a/.venv</text>
    <text x="208" y="60" class={current.active === 'a' ? 'paper-sub' : 'hdr'}>links to base Python</text>
    <text x="208" y="80" class={current.active === 'a' ? 'paper-sub' : 'hdr'}>own site-packages</text>
    <text x="208" y="102" class={current.active === 'a' ? 'paper-code' : 'code'}>httpx 0.27</text>
    <text x="208" y="128" class={current.active === 'a' ? 'paper-sub' : 'hdr'}>pyproject.toml</text>

    <rect x="378" y="16" width="166" height="132" rx="5" class={current.active === 'b' ? 'paper-box' : 'box'} />
    <text x="390" y="38" class={current.active === 'b' ? 'paper-code' : 'code'}>project-b/.venv</text>
    <text x="390" y="60" class={current.active === 'b' ? 'paper-sub' : 'hdr'}>links to base Python</text>
    <text x="390" y="80" class={current.active === 'b' ? 'paper-sub' : 'hdr'}>own site-packages</text>
    <text x="390" y="102" class={current.active === 'b' ? 'paper-code' : 'code'}>httpx 0.28</text>
    <text x="390" y="128" class={current.active === 'b' ? 'paper-sub' : 'hdr'}>pyproject.toml</text>
  </svg>

  <p class="say" aria-live="polite">{current.say}</p>
</div>

<style>
  svg { max-width: 560px; display: block; }
  .hdr { fill: var(--soft); font-size: 11.5px; font-family: var(--sans); }
  .box { fill: var(--panel); stroke: var(--line); stroke-width: 1.5; }
  .code { fill: var(--ink); font-family: var(--code); font-size: 12px; }
  .paper-box { fill: var(--paper); }
  .paper-code { fill: var(--paper-ink); font-family: var(--code); font-size: 12px; font-weight: 700; }
  .paper-sub { fill: var(--paper-ink); font-family: var(--sans); font-size: 11.5px; opacity: 0.85; }
</style>
