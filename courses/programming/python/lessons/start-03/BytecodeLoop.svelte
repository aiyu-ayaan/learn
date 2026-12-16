<script lang="ts">
  const stages = [
    {
      label: '1. Source (.py)',
      say: 'You write human-readable Python source code. Nothing runs yet.',
      title: 'add.py',
      lines: ['def add(a, b):', '    return a + b'],
      stack: [] as string[],
      highlight: 0,
    },
    {
      label: '2. Bytecode (.pyc)',
      say: 'Python compiles the whole file to bytecode instructions first. A syntax error stops here.',
      title: 'Bytecode (dis.dis)',
      lines: ['LOAD_FAST_BORROW_LOAD_FAST_BORROW (a, b)', 'BINARY_OP (+)', 'RETURN_VALUE'],
      stack: [] as string[],
      highlight: 1,
    },
    {
      label: '3. Interpreter loop',
      say: 'The Python Virtual Machine loops over each instruction, pushing values onto a stack and returning the result.',
      title: 'Value stack',
      lines: ['1. Push a (2), push b (3)', '2. Pop 2 and 3, push 5', '3. Return 5'],
      stack: ['5'],
      highlight: 2,
    },
  ];

  let step = $state(0);
  const current = $derived(stages[step]);
</script>

<div class="board">
  <div class="row">
    {#each stages as s, i}
      <button type="button" aria-pressed={step === i} onclick={() => (step = i)}>
        {s.label}
      </button>
    {/each}
  </div>

  <svg viewBox="0 0 560 165" width="100%" role="img" aria-label={current.say}>
    <rect x="16" y="14" width="150" height="36" rx="4" class={current.highlight === 0 ? 'paper-box' : 'box'} />
    <text x="28" y="37" class={current.highlight === 0 ? 'paper-code' : 'code'}>1. Source (.py)</text>

    <line x1="166" y1="32" x2="196" y2="32" class="arrow" />
    <polygon points="196,28 204,32 196,36" class="tip" />

    <rect x="206" y="14" width="160" height="36" rx="4" class={current.highlight === 1 ? 'paper-box' : 'box'} />
    <text x="218" y="37" class={current.highlight === 1 ? 'paper-code' : 'code'}>2. Bytecode (.pyc)</text>

    <line x1="366" y1="32" x2="396" y2="32" class="arrow" />
    <polygon points="396,28 404,32 396,36" class="tip" />

    <rect x="406" y="14" width="138" height="36" rx="4" class={current.highlight === 2 ? 'paper-box' : 'box'} />
    <text x="418" y="37" class={current.highlight === 2 ? 'paper-code' : 'code'}>3. PVM loop</text>

    <rect x="16" y="66" width="528" height="86" rx="5" class="box" />
    <text x="28" y="86" class="hdr">{current.title}</text>
    {#each current.lines as line, i}
      <text x="28" y={108 + i * 19} class="code">{line}</text>
    {/each}
  </svg>

  <p class="say" aria-live="polite">{current.say}</p>
</div>

<style>
  svg { max-width: 560px; display: block; }
  .hdr { fill: var(--soft); font-size: 12px; font-family: var(--sans); }
  .box { fill: var(--panel); stroke: var(--line); stroke-width: 1.5; }
  .code { fill: var(--ink); font-family: var(--code); font-size: 12.5px; }
  .arrow { stroke: var(--ink); stroke-width: 1.5; }
  .tip { fill: var(--ink); }
  .paper-box { fill: var(--paper); }
  .paper-code { fill: var(--paper-ink); font-family: var(--code); font-size: 12.5px; font-weight: 700; }
</style>
