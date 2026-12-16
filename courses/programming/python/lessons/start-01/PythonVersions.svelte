<script lang="ts">
  const envs = [
    {
      label: 'macOS / Linux',
      cmd: 'python3 --version',
      target: 'Python 3.14.6',
      note: 'On macOS and Linux, python3 runs Python 3. Typing python alone may fail or open an older install.',
      path: '/usr/bin/python3  (or Homebrew / anaconda)',
      extra: 'Use python3 -m pip to install packages for this exact Python.',
    },
    {
      label: 'Windows',
      cmd: 'py --version',
      target: 'Python 3.14.6',
      note: 'On Windows, the py launcher finds your newest Python 3. Use py -3.14 to pick an exact version.',
      path: 'C:\\Windows\\py.exe  ->  Python 3.14',
      extra: 'Use py -m pip so packages land in the same Python that py runs.',
    },
    {
      label: 'Inside a venv',
      cmd: 'python --version',
      target: 'Python 3.14.6 (.venv)',
      note: 'Inside an active virtual environment, plain python and pip are wired to that project folder.',
      path: '.venv/bin/python  (or .venv\\Scripts\\python.exe)',
      extra: 'Both python and python3 point to the environment copy.',
    },
  ];

  let active = $state(0);
  const current = $derived(envs[active]);
</script>

<div class="board">
  <div class="row">
    {#each envs as env, i}
      <button type="button" aria-pressed={active === i} onclick={() => (active = i)}>
        {env.label}
      </button>
    {/each}
  </div>

  <svg viewBox="0 0 560 150" width="100%" role="img" aria-label={current.note}>
    <rect x="16" y="18" width="210" height="54" rx="5" class="box" />
    <text x="28" y="38" class="hdr">You type</text>
    <text x="28" y="58" class="code">{current.cmd}</text>

    <line x1="226" y1="45" x2="294" y2="45" class="arrow" />
    <polygon points="294,41 302,45 294,49" class="tip" />

    <rect x="304" y="18" width="240" height="54" rx="5" class="paper-box" />
    <text x="318" y="38" class="paper-sub">Runs</text>
    <text x="318" y="58" class="paper-code">{current.target}</text>

    <rect x="16" y="88" width="528" height="46" rx="5" class="box" />
    <text x="28" y="107" class="code">{current.path}</text>
    <text x="28" y="125" class="hdr">{current.extra}</text>
  </svg>

  <p class="say" aria-live="polite">{current.note}</p>
</div>

<style>
  svg { max-width: 560px; display: block; }
  .hdr { fill: var(--soft); font-size: 12px; font-family: var(--sans); }
  .box { fill: var(--panel); stroke: var(--line); stroke-width: 1.5; }
  .code { fill: var(--ink); font-family: var(--code); font-size: 13px; }
  .arrow { stroke: var(--ink); stroke-width: 1.5; }
  .tip { fill: var(--ink); }
  .paper-box { fill: var(--paper); }
  .paper-code { fill: var(--paper-ink); font-family: var(--code); font-size: 13px; font-weight: 700; }
  .paper-sub { fill: var(--paper-ink); font-family: var(--sans); font-size: 12px; opacity: 0.8; }
</style>
