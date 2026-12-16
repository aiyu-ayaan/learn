<script lang="ts">
  const views = [
    {
      id: 'exports',
      label: 'exports & requires',
      say: 'module b declares requires a. module a exports p, so b can use public types in p, while any other package in a stays hidden.',
    },
    {
      id: 'services',
      label: 'provides & uses (services)',
      say: 'module b declares uses p.Svc without naming an implementation class. module a declares provides p.Svc with impl.MySvc.',
    },
  ] as const;

  let active = $state<'exports' | 'services'>('exports');
  const current = $derived(views.find((v) => v.id === active)!);
</script>

<div class="board">
  <div class="row" role="group" aria-label="Module relationship">
    {#each views as v}
      <button type="button" aria-pressed={active === v.id} onclick={() => (active = v.id)}>
        {v.label}
      </button>
    {/each}
  </div>

  <svg viewBox="0 0 560 175" width="100%" role="img" aria-label={current.say}>
    <rect x="16" y="18" width="215" height="138" rx="5" class="paper-box" />
    <text x="28" y="40" class="paper-code">module a</text>
    <text x="28" y="64" class="paper-code">exports p;</text>
    <text x="28" y="84" class="paper-sub">package internal (hidden)</text>
    {#if active === 'services'}
      <text x="28" y="116" class="paper-code">provides p.Svc</text>
      <text x="28" y="134" class="paper-code">  with impl.MySvc;</text>
    {:else}
      <text x="28" y="116" class="paper-sub">public class p.Greeter</text>
      <text x="28" y="134" class="paper-sub">visible to callers</text>
    {/if}

    <line x1="231" y1="87" x2="325" y2="87" class="edge" />
    <text x="278" y="76" text-anchor="middle" class="hdr">{active === 'services' ? 'ServiceLoader' : 'requires a'}</text>

    <rect x="325" y="18" width="219" height="138" rx="5" class="box" />
    <text x="337" y="40" class="code">module b</text>
    <text x="337" y="64" class="code">requires a;</text>
    {#if active === 'services'}
      <text x="337" y="96" class="code">uses p.Svc;</text>
      <text x="337" y="122" class="hdr">loads via ServiceLoader</text>
    {:else}
      <text x="337" y="96" class="code">import p.Greeter;</text>
      <text x="337" y="122" class="hdr">cannot see internal</text>
    {/if}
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
