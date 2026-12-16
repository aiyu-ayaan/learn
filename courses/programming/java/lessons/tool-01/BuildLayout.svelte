<script lang="ts">
  const views = [
    {
      id: 'maven',
      label: 'Maven (pom.xml)',
      say: 'Maven reads pom.xml, downloads JARs into ~/.m2/repository, compiles src/main/java, runs src/test/java, and writes outputs to target/.',
      buildFile: 'pom.xml',
      outDir: 'target/classes',
      cache: '~/.m2/repository',
    },
    {
      id: 'gradle',
      label: 'Gradle (build.gradle.kts)',
      say: 'Gradle reads build.gradle.kts, caches dependencies in ~/.gradle/caches, uses the same src/main and src/test layout, and writes to build/.',
      buildFile: 'build.gradle.kts',
      outDir: 'build/classes',
      cache: '~/.gradle/caches',
    },
  ] as const;

  let at = $state(0);
  const now = $derived(views[at]);
</script>

<div class="board">
  <div class="row" role="group" aria-label="Build tool">
    {#each views as v, i}
      <button type="button" aria-pressed={at === i} onclick={() => (at = i)}>
        {v.label}
      </button>
    {/each}
  </div>

  <svg viewBox="0 0 560 170" width="100%" role="img" aria-label={now.say}>
    <rect x="16" y="16" width="166" height="138" rx="5" class="paper-box" />
    <text x="28" y="38" class="paper-code">{now.buildFile}</text>
    <text x="28" y="62" class="paper-sub">groupId:artifactId:version</text>
    <text x="28" y="88" class="paper-code">src/main/java</text>
    <text x="28" y="108" class="paper-code">src/test/java</text>
    <text x="28" y="134" class="paper-sub">standard layout</text>

    <line x1="182" y1="54" x2="218" y2="54" class="edge" />
    <line x1="182" y1="112" x2="218" y2="112" class="edge" />

    <rect x="218" y="16" width="160" height="62" rx="5" class="box" />
    <text x="230" y="38" class="code">Local cache</text>
    <text x="230" y="58" class="hdr">{now.cache}</text>

    <rect x="218" y="92" width="160" height="62" rx="5" class="box" />
    <text x="230" y="114" class="code">Build output</text>
    <text x="230" y="134" class="hdr">{now.outDir}</text>

    <line x1="378" y1="47" x2="404" y2="85" class="edge" />
    <line x1="378" y1="123" x2="404" y2="85" class="edge" />

    <rect x="404" y="52" width="140" height="66" rx="5" class="box" />
    <text x="416" y="76" class="code">Classpath</text>
    <text x="416" y="96" class="hdr">classes + JARs</text>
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
