<script lang="ts">
  type State = 'Active' | 'Waiting' | 'Done';

  interface Member {
    name: string;
    role: string;
    state: State;
  }

  interface Message {
    seq: number;
    from: string;
    text: string;
  }

  const stages: { label: string; say: string; members: Member[]; messages: Message[] }[] = [
    {
      label: '1. Split & brief',
      say: 'The coordinator divides the task into non-overlapping files and posts one brief per worker.',
      members: [
        { name: 'coordinator', role: 'Splits tasks & merges at end', state: 'Active' },
        { name: '@api-worker', role: 'Owns src/api/orders.ts', state: 'Active' },
        { name: '@ui-worker', role: 'Owns src/ui/OrderRow.svelte', state: 'Active' },
        { name: '@verifier', role: 'Reviews diffs & runs tests', state: 'Waiting' },
      ],
      messages: [
        { seq: 1, from: 'coordinator', text: '@api-worker Add status filter to orders.ts. Hand off to @verifier.' },
        { seq: 2, from: 'coordinator', text: '@ui-worker Show status badge in OrderRow.svelte. Hand off to @verifier.' },
        { seq: 3, from: 'coordinator', text: '@verifier Wait for both workers, then check diffs and run tests.' },
      ],
    },
    {
      label: '2. Parallel work',
      say: 'Both workers edit in separate contexts at the same time. Waiting members cost 0 tokens.',
      members: [
        { name: 'coordinator', role: 'Asleep on board (0 tokens)', state: 'Waiting' },
        { name: '@api-worker', role: 'Running API unit tests', state: 'Active' },
        { name: '@ui-worker', role: 'Updating OrderRow markup', state: 'Active' },
        { name: '@verifier', role: 'Asleep on board (0 tokens)', state: 'Waiting' },
      ],
      messages: [
        { seq: 4, from: '@api-worker', text: '@verifier [done] Added status filter; 8/8 API tests pass.' },
      ],
    },
    {
      label: '3. Peer handoff',
      say: '@verifier wakes when mentioned, checks both diffs, and sends a missing edge case straight to @ui-worker.',
      members: [
        { name: 'coordinator', role: 'Asleep on board (0 tokens)', state: 'Waiting' },
        { name: '@api-worker', role: 'Asleep on board (0 tokens)', state: 'Waiting' },
        { name: '@ui-worker', role: 'Asleep on board (0 tokens)', state: 'Waiting' },
        { name: '@verifier', role: 'Checking diffs & test suite', state: 'Active' },
      ],
      messages: [
        { seq: 5, from: '@ui-worker', text: '@verifier [done] Added status badge to OrderRow.svelte.' },
        { seq: 6, from: '@verifier', text: '@ui-worker Cancelled orders have no colour label; add fallback text.' },
      ],
    },
    {
      label: '4. Targeted fix',
      say: 'Only @ui-worker wakes up to fix the gap. @api-worker and the coordinator stay asleep.',
      members: [
        { name: 'coordinator', role: 'Asleep on board (0 tokens)', state: 'Waiting' },
        { name: '@api-worker', role: 'Asleep on board (0 tokens)', state: 'Waiting' },
        { name: '@ui-worker', role: 'Adding fallback label', state: 'Active' },
        { name: '@verifier', role: 'Asleep on board (0 tokens)', state: 'Waiting' },
      ],
      messages: [
        { seq: 6, from: '@verifier', text: '@ui-worker Cancelled orders have no colour label; add fallback text.' },
        { seq: 7, from: '@ui-worker', text: '@verifier Added fallback label; UI build clean.' },
      ],
    },
    {
      label: '5. Final sign-off',
      say: '@verifier re-runs the full test suite and tags @coordinator [done] so the lead can report to you.',
      members: [
        { name: 'coordinator', role: 'Summarizes verified result', state: 'Active' },
        { name: '@api-worker', role: 'Finished', state: 'Done' },
        { name: '@ui-worker', role: 'Finished', state: 'Done' },
        { name: '@verifier', role: 'All checks passed', state: 'Done' },
      ],
      messages: [
        { seq: 8, from: '@verifier', text: '@coordinator [done] All 14 tests pass; diffs scoped and clean.' },
      ],
    },
  ];

  let step = $state(0);
  const current = $derived(stages[step]);
</script>

<div class="board">
  <div class="row" role="group" aria-label="Team coordination steps">
    {#each stages as s, i}
      <button type="button" aria-pressed={step === i} onclick={() => (step = i)}>
        {s.label}
      </button>
    {/each}
  </div>

  <p class="say" aria-live="polite">{current.say}</p>

  <div class="panes">
    <section class="pane" aria-label="Team roster">
      <div class="pane-head">Members</div>
      <ul class="list">
        {#each current.members as m}
          <li>
            <span class="name">{m.name}</span>
            <span
              class="badge"
              class:active={m.state === 'Active'}
              class:done={m.state === 'Done'}
            >
              {m.state}
            </span>
            <span class="role">{m.role}</span>
          </li>
        {/each}
      </ul>
    </section>

    <section class="pane" aria-label="Shared board">
      <div class="pane-head">Shared board / task list</div>
      <ul class="list">
        {#each current.messages as msg}
          <li>
            <div class="meta">#{msg.seq} <strong>{msg.from}</strong></div>
            <div class="text">{msg.text}</div>
          </li>
        {/each}
      </ul>
    </section>
  </div>
</div>

<style>
  .panes {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(15rem, 1fr));
    gap: 0.9rem;
    margin-top: 0.75rem;
  }
  .pane {
    background: var(--panel, #282a30);
    border: 1px solid var(--line, #34363e);
    border-radius: 6px;
    padding: 0.75rem;
  }
  .pane-head {
    font-size: 0.8rem;
    font-weight: 600;
    color: var(--soft, #bcbec8);
    margin-bottom: 0.5rem;
  }
  .list {
    list-style: none;
    padding: 0;
    margin: 0;
    display: grid;
    gap: 0.55rem;
  }
  .list li {
    display: grid;
    gap: 0.2rem;
    font-size: 0.88rem;
  }
  .name {
    font-weight: 600;
    color: var(--ink, #f4f4f2);
  }
  .role,
  .meta {
    font-size: 0.8rem;
    color: var(--soft, #bcbec8);
  }
  .text {
    color: var(--ink, #f4f4f2);
    line-height: 1.35;
  }
  .badge {
    display: inline-block;
    width: fit-content;
    font-size: 0.75rem;
    padding: 0.1rem 0.45rem;
    border-radius: 999px;
    background: #34363e;
    color: #bcbec8;
  }
  .badge.active {
    background: #1d7a4f;
    color: #f4f4f2;
  }
  .badge.done {
    background: #2f4f4f;
    color: #6fd69a;
  }
</style>
