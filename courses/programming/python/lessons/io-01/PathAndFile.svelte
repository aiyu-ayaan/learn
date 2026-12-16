<script lang="ts">
  interface View {
    label: string;
    say: string;
    kind: 'path' | 'encoding' | 'modes';
  }

  const views: View[] = [
    {
      label: 'Path parts',
      say: 'Path splits a file path into parent, name, stem and suffix, and / joins parts safely on any OS.',
      kind: 'path',
    },
    {
      label: 'Text and encoding',
      say: 'Files on disk store bytes. An encoding like UTF-8 translates between str characters and bytes.',
      kind: 'encoding',
    },
    {
      label: 'Open modes',
      say: 'The mode picks what open() does: r reads, w replaces or creates, a appends, and x fails if the file exists.',
      kind: 'modes',
    },
  ];

  let at = $state(0);
  const current = $derived(views[at]);
</script>

<div class="board">
  <div class="row">
    {#each views as v, i}
      <button type="button" class="mono" aria-pressed={at === i} onclick={() => (at = i)}>
        {v.label}
      </button>
    {/each}
  </div>

  {#if current.kind === 'path'}
    <svg viewBox="0 0 560 150" width="100%" role="img" aria-label={current.say}>
      <rect x="16" y="16" width="528" height="36" rx="5" class="paper-box" />
      <text x="30" y="39" class="paper-code">Path("data") / "2026" / "report.csv"</text>

      <rect x="16" y="76" width="150" height="54" rx="4" class="box" />
      <text x="28" y="96" class="hdr">.parent</text>
      <text x="28" y="117" class="code">data/2026</text>

      <rect x="178" y="76" width="140" height="54" rx="4" class="box" />
      <text x="190" y="96" class="hdr">.name</text>
      <text x="190" y="117" class="code">report.csv</text>

      <rect x="330" y="76" width="104" height="54" rx="4" class="box" />
      <text x="342" y="96" class="hdr">.stem</text>
      <text x="342" y="117" class="code">report</text>

      <rect x="446" y="76" width="98" height="54" rx="4" class="box" />
      <text x="458" y="96" class="hdr">.suffix</text>
      <text x="458" y="117" class="code">.csv</text>
    </svg>
  {:else if current.kind === 'encoding'}
    <svg viewBox="0 0 560 130" width="100%" role="img" aria-label={current.say}>
      <rect x="16" y="28" width="130" height="62" rx="5" class="paper-box" />
      <text x="30" y="52" class="paper-sub">Python str</text>
      <text x="30" y="74" class="paper-code">"café"</text>

      <line x1="146" y1="59" x2="218" y2="59" class="arrow" />
      <polygon points="218,55 226,59 218,63" class="tip" />

      <rect x="228" y="28" width="114" height="62" rx="4" class="box" />
      <text x="242" y="52" class="hdr">encoding</text>
      <text x="242" y="74" class="code">"utf-8"</text>

      <line x1="342" y1="59" x2="404" y2="59" class="arrow" />
      <polygon points="404,55 412,59 404,63" class="tip" />

      <rect x="414" y="28" width="130" height="62" rx="5" class="paper-box" />
      <text x="426" y="52" class="paper-sub">Bytes on disk</text>
      <text x="426" y="74" class="paper-code">63 61 66 c3 a9</text>
    </svg>
  {:else}
    <div class="modes">
      <div class="card">
        <span class="mono tag">'r'</span>
        <p>Read from the start. Fails if the file does not exist.</p>
      </div>
      <div class="card">
        <span class="mono tag">'w'</span>
        <p>Write from the start. Creates the file or erases old contents.</p>
      </div>
      <div class="card">
        <span class="mono tag">'a'</span>
        <p>Append at the end. Keeps existing contents.</p>
      </div>
      <div class="card">
        <span class="mono tag">'x'</span>
        <p>Exclusive create. Fails if the file already exists.</p>
      </div>
    </div>
  {/if}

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
  .modes {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(11rem, 1fr));
    gap: 0.65rem;
  }
  .card {
    border: 1.5px solid var(--line);
    border-radius: 6px;
    padding: 0.65rem 0.8rem;
  }
  .tag {
    display: inline-block;
    font-weight: 700;
    margin-bottom: 0.25rem;
  }
  .card p {
    margin: 0;
  }
</style>
