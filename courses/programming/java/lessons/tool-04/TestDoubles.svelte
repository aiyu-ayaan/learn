<script lang="ts">
  const modes = [
    {
      id: 'real',
      label: 'Real dependency',
      say: 'Production code calls SmtpMailer, which opens a network socket. Tests become slow and flaky.',
      target: 'SmtpMailer',
      note: 'sends real email',
    },
    {
      id: 'fake',
      label: 'Fake (in-memory)',
      say: 'FakeMailer implements Mailer with a List<String>. Fast, deterministic, and checks real state.',
      target: 'FakeMailer',
      note: 'stores in List<String>',
    },
    {
      id: 'mock',
      label: 'Mock (Mockito)',
      say: 'Mockito.mock(Mailer.class) records calls so verify(mailer).send(...) checks how Signup called it.',
      target: 'mock(Mailer.class)',
      note: 'records & verifies calls',
    },
  ] as const;

  let at = $state(1);
  const now = $derived(modes[at]);
</script>

<div class="board">
  <div class="row" role="group" aria-label="Dependency choice">
    {#each modes as m, i}
      <button type="button" aria-pressed={at === i} onclick={() => (at = i)}>
        {m.label}
      </button>
    {/each}
  </div>

  <svg viewBox="0 0 560 155" width="100%" role="img" aria-label={now.say}>
    <rect x="16" y="28" width="150" height="96" rx="5" class="box" />
    <text x="28" y="54" class="code">Signup</text>
    <text x="28" y="76" class="hdr">register(email)</text>
    <text x="28" y="96" class="hdr">calls mailer.send</text>

    <line x1="166" y1="76" x2="220" y2="76" class="edge" />

    <rect x="220" y="38" width="120" height="76" rx="5" class="box" />
    <text x="280" y="68" text-anchor="middle" class="code">Mailer</text>
    <text x="280" y="88" text-anchor="middle" class="hdr">interface</text>

    <line x1="340" y1="76" x2="386" y2="76" class="edge" />

    <rect x="386" y="28" width="158" height="96" rx="5" class="paper-box" />
    <text x="398" y="54" class="paper-code">{now.target}</text>
    <text x="398" y="78" class="paper-sub">{now.note}</text>
    <text x="398" y="100" class="paper-sub">{at === 0 ? 'network I/O' : 'in memory'}</text>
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
