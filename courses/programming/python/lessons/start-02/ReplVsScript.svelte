<script lang="ts">
  const modes = [
    {
      label: 'REPL (python3)',
      say: 'In the REPL, expressions print their value automatically and _ holds the last result.',
      boxTitle: 'Interactive prompt',
      lines: ['>>> 2 + 3', '5', '>>> _ * 10', '50'],
      nameVal: '"__main__"',
      guardRuns: true,
    },
    {
      label: 'Script (python3 calc.py)',
      say: 'Running a file sets __name__ to "__main__". Only print() writes output; bare expressions stay silent.',
      boxTitle: 'calc.py (run directly)',
      lines: ['2 + 3                 # silent', 'if __name__ == "__main__":', '    print(double(5))  # prints 10'],
      nameVal: '"__main__"',
      guardRuns: true,
    },
    {
      label: 'Imported (import calc)',
      say: 'Importing calc.py sets __name__ to "calc", so the if __name__ == "__main__" block is skipped.',
      boxTitle: 'calc.py (imported)',
      lines: ['def double(x): ...    # available', 'if __name__ == "__main__":', '    print(double(5))  # skipped'],
      nameVal: '"calc"',
      guardRuns: false,
    },
  ];

  let step = $state(0);
  const current = $derived(modes[step]);
</script>

<div class="board">
  <div class="row">
    {#each modes as mode, i}
      <button type="button" aria-pressed={step === i} onclick={() => (step = i)}>
        {mode.label}
      </button>
    {/each}
  </div>

  <svg viewBox="0 0 560 165" width="100%" role="img" aria-label={current.say}>
    <rect x="16" y="16" width="320" height="132" rx="5" class="box" />
    <text x="28" y="36" class="hdr">{current.boxTitle}</text>
    {#each current.lines as line, i}
      <text x="28" y={62 + i * 24} class="code">{line}</text>
    {/each}

    <rect x="352" y="16" width="192" height="62" rx="5" class="paper-box" />
    <text x="364" y="36" class="paper-sub">__name__</text>
    <text x="364" y="59" class="paper-code">{current.nameVal}</text>

    <rect x="352" y="92" width="192" height="56" rx="5" class="box" />
    <text x="364" y="112" class="hdr">Main guard runs?</text>
    <text x="364" y="133" class="code">{current.guardRuns ? 'Yes' : 'No (module only)'}</text>
  </svg>

  <p class="say" aria-live="polite">{current.say}</p>
</div>

<style>
  svg { max-width: 560px; display: block; }
  .hdr { fill: var(--soft); font-size: 12px; font-family: var(--sans); }
  .box { fill: var(--panel); stroke: var(--line); stroke-width: 1.5; }
  .code { fill: var(--ink); font-family: var(--code); font-size: 12.5px; }
  .paper-box { fill: var(--paper); }
  .paper-code { fill: var(--paper-ink); font-family: var(--code); font-size: 14px; font-weight: 700; }
  .paper-sub { fill: var(--paper-ink); font-family: var(--sans); font-size: 12px; opacity: 0.8; }
</style>
