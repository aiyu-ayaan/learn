<script lang="ts">
  const modes = [
    {
      id: 'jar',
      label: 'JAR (java -jar)',
      say: 'jar bundles .class files and a MANIFEST.MF (with Main-Class) into app.jar. The user machine must already have Java installed.',
      boxTitle: 'app.jar',
      line1: 'META-INF/MANIFEST.MF',
      line2: 'Main.class + libs',
      needsJvm: 'Needs installed JVM',
    },
    {
      id: 'jlink',
      label: 'jlink (runtime image)',
      say: 'jlink combines your modules with only the JDK modules you need into a self-contained folder with its own java launcher.',
      boxTitle: 'image/ folder',
      line1: 'bin/java (bundled)',
      line2: 'your modules + java.base',
      needsJvm: 'No system JDK needed',
    },
    {
      id: 'jpackage',
      label: 'jpackage (native installer)',
      say: 'jpackage wraps a jlink runtime image and your app into a native installer (.dmg, .msi, .deb) with a native executable.',
      boxTitle: 'MyApp.deb / .msi / .dmg',
      line1: 'native launcher',
      line2: 'bundled runtime + app',
      needsJvm: 'Double-click install',
    },
  ] as const;

  let at = $state(0);
  const now = $derived(modes[at]);
</script>

<div class="board">
  <div class="row" role="group" aria-label="Packaging tool">
    {#each modes as m, i}
      <button type="button" aria-pressed={at === i} onclick={() => (at = i)}>
        {m.label}
      </button>
    {/each}
  </div>

  <svg viewBox="0 0 560 155" width="100%" role="img" aria-label={now.say}>
    <rect x="16" y="24" width="160" height="104" rx="5" class="box" />
    <text x="28" y="50" class="code">Compiled code</text>
    <text x="28" y="74" class="hdr">out/*.class</text>
    <text x="28" y="96" class="hdr">dependencies</text>

    <line x1="176" y1="76" x2="226" y2="76" class="edge" />

    <rect x="226" y="24" width="180" height="104" rx="5" class="paper-box" />
    <text x="238" y="50" class="paper-code">{now.boxTitle}</text>
    <text x="238" y="74" class="paper-sub">{now.line1}</text>
    <text x="238" y="96" class="paper-sub">{now.line2}</text>

    <line x1="406" y1="76" x2="432" y2="76" class="edge" />

    <rect x="432" y="38" width="114" height="76" rx="5" class="box" />
    <text x="489" y="72" text-anchor="middle" class="hdr">{now.needsJvm}</text>
    <text x="489" y="92" text-anchor="middle" class="code">Runs app</text>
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
