<script lang="ts">
  const views = [
    {
      label: '1. def double(x):',
      say: 'def creates a function object on the heap and binds the name double to it.',
      names: [{ name: 'double', target: 'fn' }],
      showFn: true,
      showLen: false,
      extra: '',
    },
    {
      label: '2. f = double',
      say: 'f = double does not copy the function. Both names refer to the same function object.',
      names: [{ name: 'double', target: 'fn' }, { name: 'f', target: 'fn' }],
      showFn: true,
      showLen: false,
      extra: '',
    },
    {
      label: '3. del double',
      say: 'del double removes the name double. The function object stays alive because f still refers to it.',
      names: [{ name: 'f', target: 'fn' }],
      showFn: true,
      showLen: false,
      extra: '',
    },
    {
      label: '4. sorted(words, key=len)',
      say: 'Passing len without () hands sorted the function object itself, so sorted can call len on each item.',
      names: [{ name: 'key', target: 'len' }],
      showFn: false,
      showLen: true,
      extra: 'sorted calls key(w) for each word',
    },
  ];
  let step = $state(0);
  const current = $derived(views[step]);
</script>

<div class="board">
  <div class="row">
    {#each views as v, i}
      <button type="button" class="mono" aria-pressed={step === i} onclick={() => (step = i)}>
        {v.label}
      </button>
    {/each}
  </div>

  <svg viewBox="0 0 560 155" width="100%" role="img" aria-label={current.say}>
    <text x="16" y="22" class="hdr">Names</text>
    <text x="270" y="22" class="hdr">Heap objects</text>

    {#each current.names as n, i}
      <rect x="16" y={36 + i * 44} width="130" height="32" rx="4" class="box" />
      <text x="28" y={57 + i * 44} class="code">{n.name}</text>
      <line x1="146" y1={52 + i * 44} x2="262" y2="66" class="arrow" />
      <polygon points="262,62 270,66 262,70" class="tip" />
    {/each}

    {#if current.showFn}
      <rect x="272" y="42" width="250" height="52" rx="5" class="paper-box" />
      <text x="286" y="64" class="paper-code">&lt;function double&gt;</text>
      <text x="286" y="83" class="paper-sub">takes x, returns x * 2</text>
    {/if}

    {#if current.showLen}
      <rect x="272" y="42" width="250" height="52" rx="5" class="paper-box" />
      <text x="286" y="64" class="paper-code">&lt;built-in function len&gt;</text>
      <text x="286" y="83" class="paper-sub">{current.extra}</text>
    {/if}
  </svg>

  <p class="say" aria-live="polite">{current.say}</p>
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
