<script lang="ts">
  const stages = [
    {
      id: 'source',
      label: 'SOURCE (@Override)',
      say: 'Kept only in .java source files and discarded by javac. Used for compiler checks and compile-time annotation processors.',
      inSource: true,
      inClass: false,
      inRuntime: false,
    },
    {
      id: 'class',
      label: 'CLASS (default)',
      say: 'Written into the .class file by javac, but not loaded for reflection at run time. This is the default when @Retention is omitted.',
      inSource: true,
      inClass: true,
      inRuntime: false,
    },
    {
      id: 'runtime',
      label: 'RUNTIME (@Test, @Check)',
      say: 'Kept in .class files and available at run time via Method.getAnnotation(...) or reflection frameworks.',
      inSource: true,
      inClass: true,
      inRuntime: true,
    },
  ] as const;

  let at = $state(2);
  const now = $derived(stages[at]);
</script>

<div class="board">
  <div class="row" role="group" aria-label="Retention policy">
    {#each stages as s, i}
      <button type="button" aria-pressed={at === i} onclick={() => (at = i)}>
        {s.label}
      </button>
    {/each}
  </div>

  <svg viewBox="0 0 560 140" width="100%" role="img" aria-label={now.say}>
    <rect x="16" y="24" width="154" height="90" rx="5" class={now.inSource ? 'paper-box' : 'box'} />
    <text x="93" y="56" text-anchor="middle" class={now.inSource ? 'paper-code' : 'code'}>1. Source (.java)</text>
    <text x="93" y="80" text-anchor="middle" class={now.inSource ? 'paper-sub' : 'hdr'}>javac &amp; processors</text>

    <line x1="170" y1="69" x2="203" y2="69" class="edge" />

    <rect x="203" y="24" width="154" height="90" rx="5" class={now.inClass ? 'paper-box' : 'box'} />
    <text x="280" y="56" text-anchor="middle" class={now.inClass ? 'paper-code' : 'code'}>2. Bytecode (.class)</text>
    <text x="280" y="80" text-anchor="middle" class={now.inClass ? 'paper-sub' : 'hdr'}>{now.inClass ? 'present' : 'discarded'}</text>

    <line x1="357" y1="69" x2="390" y2="69" class="edge" />

    <rect x="390" y="24" width="154" height="90" rx="5" class={now.inRuntime ? 'paper-box' : 'box'} />
    <text x="467" y="56" text-anchor="middle" class={now.inRuntime ? 'paper-code' : 'code'}>3. Run time (JVM)</text>
    <text x="467" y="80" text-anchor="middle" class={now.inRuntime ? 'paper-sub' : 'hdr'}>{now.inRuntime ? 'visible to reflection' : 'not visible'}</text>
  </svg>

  <p class="say" aria-live="polite">{now.say}</p>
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
