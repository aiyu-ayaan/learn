<script lang="ts">
  const parts = [
    {
      name: 'Summary',
      say: 'States what the task accomplished and the resulting workspace state. Start here to check the outcome before reading details.',
    },
    {
      name: 'Changes made',
      say: 'Groups key edits by file or feature with clickable links and line ranges to created or modified files.',
    },
    {
      name: 'What was tested',
      say: 'Lists the tests, edge cases, manual checks, or browser flows the agent exercised.',
    },
    {
      name: 'Validation results',
      say: 'Pastes the exact verification commands and observed pass/fail output. Highlight a line and press c to ask for extra checks.',
    },
    {
      name: 'Screenshots & media',
      say: 'Embeds browser screenshots and recordings inline in the App side panel. In the CLI /artifact picker, media files sit in a collapsible Media drawer.',
    },
  ] as const;

  let at = $state(0);
</script>

<div class="board">
  <div class="row" role="group" aria-label="Walkthrough sections">
    {#each parts as part, i}
      <button type="button" aria-pressed={at === i} onclick={() => (at = i)}>
        {part.name}
      </button>
    {/each}
  </div>

  <div class="doc">
    <div class="doc-head">
      <span class="mono">walkthrough.md</span>
      <span class="badge">Summary only — no Proceed button</span>
    </div>

    <div class="section" class:active={at === 0}>
      <div class="sec-title">## Summary</div>
      <div class="sec-body">Added GET /v1/bookmarks/ and verified response shapes against existing endpoints.</div>
    </div>

    <div class="section" class:active={at === 1}>
      <div class="sec-title">## Changes made</div>
      <div class="sec-body mono">src/routes/bookmarks.ts#L12-L44 — handler and validation</div>
    </div>

    <div class="section" class:active={at === 2}>
      <div class="sec-title">## What was tested</div>
      <div class="sec-body">Valid user list, empty bookmark list, and missing bookmark 404.</div>
    </div>

    <div class="section" class:active={at === 3}>
      <div class="sec-title">## Validation results</div>
      <div class="sec-body mono">pnpm test → tests 5 | pass 5 | fail 0</div>
    </div>

    <div class="section" class:active={at === 4}>
      <div class="sec-title">## Embedded media</div>
      <div class="sec-body media-row">
        <span class="media-box">![Desktop 1440px](./bookmarks-desktop.png)</span>
        <span class="media-box">![Mobile 390px](./bookmarks-mobile.png)</span>
      </div>
    </div>
  </div>

  <p class="say" aria-live="polite">{parts[at].say}</p>
</div>

<style>
  .doc {
    background: var(--panel);
    border: 1px solid var(--line);
    border-radius: var(--radius-s);
    padding: 0.9rem;
    display: grid;
    gap: 0.55rem;
  }
  .doc-head {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    gap: 0.5rem;
    padding-bottom: 0.45rem;
    border-bottom: 1px solid var(--line);
    font-size: 0.88rem;
  }
  .badge {
    border: 1px solid var(--line);
    border-radius: 999px;
    padding: 0.1rem 0.6rem;
    color: var(--soft);
    font-size: 0.8rem;
  }
  .section {
    padding: 0.55rem 0.7rem;
    border-radius: 6px;
    border: 1px solid transparent;
    display: grid;
    gap: 0.25rem;
  }
  .section.active {
    background: var(--paper);
    color: var(--paper-ink);
    border-color: var(--paper);
  }
  .sec-title {
    font-weight: 700;
    font-size: 0.88rem;
  }
  .sec-body {
    font-size: 0.86rem;
    color: var(--soft);
    overflow-wrap: anywhere;
  }
  .section.active .sec-body {
    color: var(--paper-ink);
  }
  .media-row {
    display: flex;
    flex-wrap: wrap;
    gap: 0.45rem;
  }
  .media-box {
    border: 1px dashed var(--line);
    border-radius: 4px;
    padding: 0.2rem 0.45rem;
    font-family: var(--code);
    font-size: 0.8rem;
  }
  .section.active .media-box {
    border-color: var(--paper-rule);
  }
</style>
