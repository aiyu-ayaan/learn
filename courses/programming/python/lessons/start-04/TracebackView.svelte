<script lang="ts">
  const steps = [
    {
      label: '1. Start at the bottom',
      say: 'Read the last line first: ZeroDivisionError tells you what went wrong (division by zero).',
      focusLine: 8,
      frames: ['main()', 'average([])', 'divide(0, 0)  <- crashed'],
    },
    {
      label: '2. Read the last frame',
      say: 'Look directly above the error for the exact file, line, and caret markers (~~~~~~^~~~~~~) where it failed.',
      focusLine: 6,
      frames: ['main()', 'average([])', 'divide(0, 0)  <- line 2'],
    },
    {
      label: '3. Walk up the stack',
      say: 'Move upward to see who called divide: average([]) passed len([]) = 0 from line 5, called by main() on line 8.',
      focusLine: 2,
      frames: ['main()        <- line 8', 'average([])   <- line 5', 'divide(0, 0)  <- line 2'],
    },
  ];

  const tbLines = [
    'Traceback (most recent call last):',
    '  File "s04_tb.py", line 10, in <module>: main()',
    '  File "s04_tb.py", line 8, in main: print(average([]))',
    '  File "s04_tb.py", line 5, in average: return divide(sum(nums), len(nums))',
    '  File "s04_tb.py", line 2, in divide:',
    '    return total / count',
    '           ~~~~~~^~~~~~~',
    'ZeroDivisionError: division by zero',
  ];

  let step = $state(0);
  const current = $derived(steps[step]);
</script>

<div class="board">
  <div class="row">
    {#each steps as s, i}
      <button type="button" aria-pressed={step === i} onclick={() => (step = i)}>
        {s.label}
      </button>
    {/each}
  </div>

  <svg viewBox="0 0 560 205" width="100%" role="img" aria-label={current.say}>
    <rect x="12" y="12" width="356" height="182" rx="5" class="box" />
    <text x="22" y="30" class="hdr">Traceback (most recent call last)</text>
    {#each tbLines.slice(1) as line, i}
      {@const isFocus = (step === 0 && i === 6) || (step === 1 && (i === 4 || i === 5)) || (step === 2 && (i === 1 || i === 2))}
      <text x="22" y={50 + i * 20} class={isFocus ? 'hi' : 'code'}>{line}</text>
    {/each}

    <rect x="380" y="12" width="168" height="182" rx="5" class="box" />
    <text x="392" y="30" class="hdr">Call stack</text>
    {#each current.frames as frame, i}
      <rect x="392" y={46 + i * 44} width="144" height="34" rx="4" class={i === 2 ? 'paper-box' : 'frame'} />
      <text x="400" y={67 + i * 44} class={i === 2 ? 'paper-code' : 'code'}>{frame}</text>
    {/each}
  </svg>

  <p class="say" aria-live="polite">{current.say}</p>
</div>

<style>
  svg { max-width: 560px; display: block; }
  .hdr { fill: var(--soft); font-size: 11.5px; font-family: var(--sans); }
  .box { fill: var(--panel); stroke: var(--line); stroke-width: 1.5; }
  .frame { fill: var(--raised, #34363e); stroke: var(--line); stroke-width: 1; }
  .code { fill: var(--ink); font-family: var(--code); font-size: 10.5px; }
  .hi { fill: #8cbcff; font-family: var(--code); font-size: 10.5px; font-weight: 700; }
  .paper-box { fill: var(--paper); }
  .paper-code { fill: var(--paper-ink); font-family: var(--code); font-size: 10.5px; font-weight: 700; }
</style>
