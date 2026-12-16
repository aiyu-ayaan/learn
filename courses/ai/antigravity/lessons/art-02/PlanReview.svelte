<script lang="ts">
  const stages = [
    {
      label: '1. Read the plan',
      say: 'The Implementation Plan card appears in the conversation with a Proceed button, while the full plan opens in the side panel.',
      chatNote: 'Agent: Here is the plan for GET /v1/bookmarks/.',
      cardState: 'idle',
      chip: '',
      highlight: false,
      commentBox: false,
      outcome: 'Waiting for your review before editing files.',
    },
    {
      label: '2. Comment inline',
      say: 'Highlighting a line and clicking Add Comment attaches a comment chip above your message box. Hover the chip to preview every note.',
      chatNote: 'Agent: Here is the plan for GET /v1/bookmarks/.',
      cardState: 'idle',
      chip: '1 Comment',
      highlight: true,
      commentBox: true,
      outcome: 'Comment attached. Ready to Proceed or send feedback.',
    },
    {
      label: '3. Click Proceed',
      say: 'Clicking Proceed starts implementation immediately with your attached comments applied.',
      chatNote: 'You: Proceeded with 1 Comment',
      cardState: 'proceeded',
      chip: '',
      highlight: true,
      commentBox: false,
      outcome: 'Agent edits files, runs tests, and posts a Walkthrough card.',
    },
    {
      label: '4. Send feedback',
      say: 'Sending a message instead of clicking Proceed asks the agent to revise the plan first and request another review.',
      chatNote: 'You: Update the plan to paginate with a cursor.',
      cardState: 'iterating',
      chip: '',
      highlight: true,
      commentBox: false,
      outcome: 'Agent updates the implementation plan; no files edited yet.',
    },
  ] as const;

  let at = $state(0);
  const current = $derived(stages[at]);
</script>

<div class="board">
  <div class="row" role="group" aria-label="Plan review steps">
    {#each stages as stage, i}
      <button type="button" aria-pressed={at === i} onclick={() => (at = i)}>
        {stage.label}
      </button>
    {/each}
  </div>

  <div class="panes">
    <section class="pane" aria-label="Conversation">
      <div class="pane-head">Conversation</div>
      <div class="chat-msg">{current.chatNote}</div>
      <div class="card" class:active={current.cardState === 'idle'}>
        <div class="card-title">Implementation Plan</div>
        <div class="card-sub">{current.outcome}</div>
        {#if current.cardState === 'idle'}
          <span class="proceed-btn">Proceed</span>
        {/if}
      </div>
      {#if current.chip}
        <div class="chip-row">
          <span class="chip">{current.chip}</span>
        </div>
      {/if}
      <div class="composer">Message box</div>
    </section>

    <section class="pane" aria-label="Side panel">
      <div class="pane-head">Side panel: Implementation Plan</div>
      <div class="plan-line">## Proposed changes</div>
      <div class="plan-line">Add GET /v1/bookmarks/ handler</div>
      <div class="plan-line" class:hl={current.highlight}>
        Return 404 body {"{ error: 'not_found' }"}
      </div>
      {#if current.commentBox}
        <div class="comment-box">
          <div class="comment-text">Use the same 404 body as DELETE so clients only handle one shape.</div>
          <div class="comment-tag">Add Comment</div>
        </div>
      {/if}
      <div class="plan-line">## Verification: run API tests</div>
    </section>
  </div>

  <p class="say" aria-live="polite">{current.say}</p>
</div>

<style>
  .panes {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(15rem, 1fr));
    gap: 1rem;
  }
  .pane {
    background: var(--panel);
    border: 1px solid var(--line);
    border-radius: var(--radius-s);
    padding: 0.85rem;
    display: grid;
    gap: 0.65rem;
    align-content: start;
    font-size: 0.92rem;
  }
  .pane-head {
    font-weight: 700;
    color: var(--soft);
    font-size: 0.85rem;
    border-bottom: 1px solid var(--line);
    padding-bottom: 0.35rem;
  }
  .chat-msg {
    color: var(--ink);
    font-size: 0.9rem;
  }
  .card {
    background: var(--raised);
    border: 1px solid var(--line);
    border-radius: var(--radius-s);
    padding: 0.65rem;
    display: grid;
    gap: 0.45rem;
  }
  .card.active {
    border-color: var(--focus);
  }
  .card-title {
    font-weight: 700;
  }
  .card-sub {
    color: var(--soft);
    font-size: 0.86rem;
  }
  .proceed-btn {
    justify-self: start;
    background: var(--ink);
    color: var(--page);
    font-weight: 700;
    font-size: 0.82rem;
    padding: 0.2rem 0.65rem;
    border-radius: 5px;
  }
  .chip-row {
    display: flex;
  }
  .chip {
    background: var(--raised);
    color: var(--ink);
    border: 1px solid var(--focus);
    font-weight: 700;
    font-size: 0.8rem;
    padding: 0.15rem 0.55rem;
    border-radius: 999px;
  }
  .composer {
    border: 1px dashed var(--line);
    border-radius: 5px;
    padding: 0.35rem 0.6rem;
    color: var(--off);
    font-size: 0.84rem;
  }
  .plan-line {
    font-family: var(--code);
    font-size: 0.84rem;
    padding: 0.2rem 0.4rem;
    border-radius: 4px;
    color: var(--soft);
    overflow-wrap: anywhere;
  }
  .plan-line.hl {
    background: var(--raised);
    color: var(--ink);
    border-left: 3px solid var(--focus);
    font-weight: 700;
  }
  .comment-box {
    border-left: 3px solid var(--focus);
    background: var(--raised);
    padding: 0.5rem 0.65rem;
    border-radius: 4px;
    display: grid;
    gap: 0.35rem;
  }
  .comment-text {
    font-size: 0.85rem;
    color: var(--ink);
  }
  .comment-tag {
    font-size: 0.78rem;
    color: var(--focus);
    font-weight: 700;
  }
</style>
