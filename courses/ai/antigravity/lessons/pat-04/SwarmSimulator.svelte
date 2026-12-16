<script lang="ts">
  type MemberState = 'Active' | 'Waiting' | 'Killed';

  interface Member {
    name: string;
    role: string;
    state: MemberState;
  }

  interface Post {
    seq: number;
    from: string;
    text: string;
  }

  const stages: {
    label: string;
    say: string;
    members: Member[];
    posts: Post[];
  }[] = [
    {
      label: '1. Split & brief',
      say: 'Your chat becomes the coordinator. It divides the task into non-overlapping files and posts a public brief for each worker.',
      members: [
        { name: 'coordinator', role: 'Splits work & reports to you', state: 'Active' },
        { name: '@date-tests', role: 'Owns src/utils/date.test.ts', state: 'Active' },
        { name: '@currency-tests', role: 'Owns src/utils/currency.test.ts', state: 'Active' },
        { name: '@verifier', role: 'Reviews diffs & runs npm test', state: 'Waiting' },
        { name: '@monitor', role: 'Wakes only if swarm stalls', state: 'Waiting' },
      ],
      posts: [
        { seq: 1, from: 'coordinator', text: '@date-tests Add unit tests for src/utils/date.ts. Report to @verifier.' },
        { seq: 2, from: 'coordinator', text: '@currency-tests Add unit tests for src/utils/currency.ts. Report to @verifier.' },
        { seq: 3, from: 'coordinator', text: '@verifier Wait for both workers, then review diffs and run npm test.' },
      ],
    },
    {
      label: '2. Parallel work',
      say: 'Workers run in clean, separate contexts at the same time. Waiting members (@verifier and @monitor) use no tokens.',
      members: [
        { name: 'coordinator', role: 'Waiting for reports', state: 'Waiting' },
        { name: '@date-tests', role: 'Writing date utility tests', state: 'Active' },
        { name: '@currency-tests', role: 'Writing currency tests', state: 'Active' },
        { name: '@verifier', role: 'Asleep on board (0 tokens)', state: 'Waiting' },
        { name: '@monitor', role: 'Asleep on board (0 tokens)', state: 'Waiting' },
      ],
      posts: [
        { seq: 3, from: 'coordinator', text: '@verifier Wait for both workers, then review diffs and run npm test.' },
        { seq: 4, from: '@date-tests', text: '@verifier [done] Added 6 tests in src/utils/date.test.ts.' },
      ],
    },
    {
      label: '3. Verifier checks',
      say: 'Mentioning @verifier wakes it up. It reads diffs, runs npm test, and sends problems straight back to the worker.',
      members: [
        { name: 'coordinator', role: 'Waiting for @verifier', state: 'Waiting' },
        { name: '@date-tests', role: 'Asleep on board (0 tokens)', state: 'Waiting' },
        { name: '@currency-tests', role: 'Asleep on board (0 tokens)', state: 'Waiting' },
        { name: '@verifier', role: 'Running npm test & diff check', state: 'Active' },
        { name: '@monitor', role: 'Asleep on board (0 tokens)', state: 'Waiting' },
      ],
      posts: [
        { seq: 4, from: '@date-tests', text: '@verifier [done] Added 6 tests in src/utils/date.test.ts.' },
        { seq: 5, from: '@currency-tests', text: '@verifier [done] Added 4 tests in src/utils/currency.test.ts.' },
        { seq: 6, from: '@verifier', text: '@currency-tests Missing zero-decimal JPY case; please add and re-test.' },
      ],
    },
    {
      label: '4. Fix & sign-off',
      say: 'Only @currency-tests wakes up to fix the gap. Once verified, @verifier posts [done] to the coordinator.',
      members: [
        { name: 'coordinator', role: 'Summarizing final result', state: 'Active' },
        { name: '@date-tests', role: 'Asleep on board (0 tokens)', state: 'Waiting' },
        { name: '@currency-tests', role: 'Asleep on board (0 tokens)', state: 'Waiting' },
        { name: '@verifier', role: 'Asleep on board (0 tokens)', state: 'Waiting' },
        { name: '@monitor', role: 'Asleep on board (0 tokens)', state: 'Waiting' },
      ],
      posts: [
        { seq: 7, from: '@currency-tests', text: '@verifier Added JPY case; 5/5 passing.' },
        { seq: 8, from: '@verifier', text: '@coordinator [done] All 11 tests pass; diffs clean.' },
      ],
    },
    {
      label: '5. Retire workers',
      say: 'Waiting workers cost nothing, or the coordinator can kill them permanently (after landing any isolated working copies).',
      members: [
        { name: 'coordinator', role: 'Done · ready for next prompt', state: 'Active' },
        { name: '@date-tests', role: 'Removed permanently', state: 'Killed' },
        { name: '@currency-tests', role: 'Removed permanently', state: 'Killed' },
        { name: '@verifier', role: 'Removed permanently', state: 'Killed' },
        { name: '@monitor', role: 'Removed permanently', state: 'Killed' },
      ],
      posts: [
        { seq: 8, from: '@verifier', text: '@coordinator [done] All 11 tests pass; diffs clean.' },
      ],
    },
  ];

  let step = $state(0);
  const current = $derived(stages[step]);
</script>

<div class="board">
  <div class="row" role="group" aria-label="Swarm lifecycle steps">
    {#each stages as s, i}
      <button type="button" aria-pressed={step === i} onclick={() => (step = i)}>
        {s.label}
      </button>
    {/each}
  </div>

  <p class="say" aria-live="polite">{current.say}</p>

  <div class="panes">
    <section class="pane" aria-label="Roster">
      <div class="pane-head">Roster</div>
      <ul class="roster">
        {#each current.members as m}
          <li>
            <span class="m-name">{m.name}</span>
            <span class="badge" class:active={m.state === 'Active'} class:killed={m.state === 'Killed'}>
              {m.state}
            </span>
            <span class="m-role">{m.role}</span>
          </li>
        {/each}
      </ul>
    </section>

    <section class="pane" aria-label="Shared board posts">
      <div class="pane-head">Board</div>
      <ul class="posts">
        {#each current.posts as p}
          <li>
            <div class="p-meta">#{p.seq} <strong>{p.from}</strong></div>
            <div class="p-text">{p.text}</div>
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
    background: var(--panel);
    border: 1px solid var(--line);
    border-radius: var(--radius-s);
    padding: 0.75rem;
    display: grid;
    gap: 0.5rem;
    align-content: start;
  }
  .pane-head {
    font-weight: 700;
    font-size: 0.85rem;
    color: var(--soft);
    border-bottom: 1px solid var(--line);
    padding-bottom: 0.3rem;
  }
  .roster, .posts {
    list-style: none;
    padding: 0;
    margin: 0;
    display: grid;
    gap: 0.45rem;
  }
  .roster li {
    display: grid;
    grid-template-columns: 1fr auto;
    gap: 0.15rem 0.5rem;
    padding: 0.45rem 0.55rem;
    background: var(--raised);
    border: 1px solid var(--line);
    border-radius: 4px;
    font-size: 0.86rem;
  }
  .m-name { font-family: var(--code); font-weight: 700; color: var(--ink); }
  .m-role { grid-column: 1 / -1; color: var(--soft); font-size: 0.82rem; }
  .badge {
    font-family: var(--code);
    font-size: 0.78rem;
    color: var(--soft);
  }
  .badge.active { color: var(--good); font-weight: 700; }
  .badge.killed { color: var(--off); text-decoration: line-through; }
  .posts li {
    padding: 0.45rem 0.55rem;
    background: var(--raised);
    border: 1px solid var(--line);
    border-radius: 4px;
    font-size: 0.86rem;
  }
  .p-meta { font-size: 0.8rem; color: var(--soft); margin-bottom: 0.15rem; }
  .p-text { color: var(--ink); overflow-wrap: anywhere; }
</style>
