<script lang="ts">
  const views = [
    {
      label: '1. x = 999999',
      say: 'An int object on the heap stores a header (refcount + type pointer) before its digit payload. That is why sys.getsizeof(0) is 28 bytes.',
      names: [{ name: 'x', target: 'int' }],
      refcnt: '1 (plus temp refs)',
      typeLabel: 'int',
      payload: 'digits: [999999]',
      size: '28 bytes',
      showList: false,
    },
    {
      label: '2. y = x',
      say: 'Binding another name does not copy the object. Python increments ob_refcnt on the same heap object.',
      names: [{ name: 'x', target: 'int' }, { name: 'y', target: 'int' }],
      refcnt: '2 (incremented)',
      typeLabel: 'int',
      payload: 'digits: [999999]',
      size: '28 bytes (shared)',
      showList: false,
    },
    {
      label: '3. del y',
      say: 'del y removes the name y and decrements ob_refcnt. The object stays alive because x still refers to it.',
      names: [{ name: 'x', target: 'int' }],
      refcnt: '1 (decremented)',
      typeLabel: 'int',
      payload: 'digits: [999999]',
      size: '28 bytes',
      showList: false,
    },
    {
      label: '4. wrapper = [big]',
      say: 'A list stores a header plus an array of pointers to its elements. sys.getsizeof(wrapper) is 64 bytes even if big holds 1,000 items.',
      names: [{ name: 'wrapper', target: 'list' }],
      refcnt: '1',
      typeLabel: 'list',
      payload: 'ptrs: [ -> big ]',
      size: '64 bytes (shallow)',
      showList: true,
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

  <svg viewBox="0 0 560 175" width="100%" role="img" aria-label={current.say}>
    <text x="16" y="20" class="hdr">Names</text>
    <text x="210" y="20" class="hdr">Heap object ({current.size})</text>

    {#each current.names as n, i}
      <rect x="16" y={34 + i * 44} width="120" height="32" rx="4" class="box" />
      <text x="28" y={55 + i * 44} class="code">{n.name}</text>
      <line x1="136" y1={50 + i * 44} x2="202" y2="66" class="arrow" />
      <polygon points="202,62 210,66 202,70" class="tip" />
    {/each}

    <rect x="212" y="34" width="332" height="122" rx="6" class="paper-box" />
    <text x="226" y="54" class="hdr-dark">Object header</text>
    <rect x="226" y="62" width="146" height="34" rx="4" class="slot" />
    <text x="234" y="83" class="slot-text">ob_refcnt: {current.refcnt}</text>
    <rect x="380" y="62" width="150" height="34" rx="4" class="slot" />
    <text x="388" y="83" class="slot-text">ob_type: {current.typeLabel}</text>

    <text x="226" y="114" class="hdr-dark">Payload</text>
    <rect x="226" y="120" width="304" height="26" rx="4" class="slot" />
    <text x="234" y="137" class="slot-text">{current.payload}</text>
  </svg>

  <p class="say" aria-live="polite">{current.say}</p>
</div>

<style>
  svg { max-width: 560px; display: block; }
  .hdr { fill: var(--soft); font-size: 12px; font-family: var(--sans); }
  .hdr-dark { fill: var(--paper-ink); font-size: 11px; font-family: var(--sans); opacity: 0.7; }
  .box { fill: var(--panel); stroke: var(--line); stroke-width: 1.5; }
  .code { fill: var(--ink); font-family: var(--code); font-size: 13px; }
  .arrow { stroke: var(--ink); stroke-width: 1.5; }
  .tip { fill: var(--ink); }
  .paper-box { fill: var(--paper); }
  .slot { fill: #e6e7ec; stroke: #c4c7d0; stroke-width: 1; }
  .slot-text { fill: var(--paper-ink); font-family: var(--code); font-size: 11.5px; }
</style>
