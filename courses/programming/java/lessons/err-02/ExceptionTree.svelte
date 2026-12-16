<script lang="ts">
  const nodes = [
    {
      id: 'checked',
      label: 'Checked (IOException, SQLException)',
      say: 'Subclasses of Exception (other than RuntimeException). The compiler checks that every caller either catches them or declares throws.',
    },
    {
      id: 'unchecked',
      label: 'Unchecked (RuntimeException)',
      say: 'NullPointerException, IllegalArgumentException, IndexOutOfBoundsException. Usually programming bugs; callers are not forced to catch them.',
    },
    {
      id: 'error',
      label: 'Error (OutOfMemoryError)',
      say: 'Serious JVM failures such as OutOfMemoryError or StackOverflowError. Unchecked, and normal code should not catch them.',
    },
  ] as const;

  let active = $state<'checked' | 'unchecked' | 'error'>('checked');
  const current = $derived(nodes.find((n) => n.id === active)!);
</script>

<div class="board">
  <div class="row" role="group" aria-label="Throwable branch">
    {#each nodes as n}
      <button type="button" aria-pressed={active === n.id} onclick={() => (active = n.id)}>
        {n.label}
      </button>
    {/each}
  </div>

  <svg viewBox="0 0 560 220" width="100%" role="img" aria-label={current.say}>
    <rect x="200" y="12" width="160" height="34" rx="5" class="box" />
    <text x="280" y="33" text-anchor="middle" class="code">Throwable</text>

    <line x1="235" y1="46" x2="105" y2="82" class="edge" />
    <line x1="325" y1="46" x2="435" y2="82" class="edge" />

    <rect x="18" y="82" width="174" height="52" rx="5" class={active === 'error' ? 'paper-box' : 'box'} />
    <text x="105" y="104" text-anchor="middle" class={active === 'error' ? 'paper-code' : 'code'}>Error</text>
    <text x="105" y="122" text-anchor="middle" class={active === 'error' ? 'paper-sub' : 'hdr'}>unchecked (JVM)</text>

    <rect x="348" y="82" width="174" height="40" rx="5" class="box" />
    <text x="435" y="106" text-anchor="middle" class="code">Exception</text>

    <line x1="395" y1="122" x2="295" y2="156" class="edge" />
    <line x1="475" y1="122" x2="475" y2="156" class="edge" />

    <rect x="195" y="156" width="190" height="52" rx="5" class={active === 'checked' ? 'paper-box' : 'box'} />
    <text x="290" y="178" text-anchor="middle" class={active === 'checked' ? 'paper-code' : 'code'}>IOException, ...</text>
    <text x="290" y="196" text-anchor="middle" class={active === 'checked' ? 'paper-sub' : 'hdr'}>checked by compiler</text>

    <rect x="398" y="156" width="150" height="52" rx="5" class={active === 'unchecked' ? 'paper-box' : 'box'} />
    <text x="473" y="178" text-anchor="middle" class={active === 'unchecked' ? 'paper-code' : 'code'}>RuntimeException</text>
    <text x="473" y="196" text-anchor="middle" class={active === 'unchecked' ? 'paper-sub' : 'hdr'}>unchecked</text>
  </svg>

  <p class="say" aria-live="polite">{current.say}</p>
</div>

<style>
  svg { max-width: 560px; display: block; }
  .edge { stroke: var(--line); stroke-width: 1.5; }
  .hdr { fill: var(--soft); font-size: 11px; font-family: var(--sans); }
  .box { fill: var(--panel); stroke: var(--line); stroke-width: 1.5; }
  .code { fill: var(--ink); font-family: var(--code); font-size: 12px; }
  .paper-box { fill: var(--paper); }
  .paper-code { fill: var(--paper-ink); font-family: var(--code); font-size: 12px; font-weight: 700; }
  .paper-sub { fill: var(--paper-ink); font-family: var(--sans); font-size: 11px; opacity: 0.85; }
</style>
