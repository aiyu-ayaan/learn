<script lang="ts">
  interface Mode {
    id: string;
    label: string;
    implName: string;
    implDetail: string;
    edgeNote: string;
    say: string;
  }

  const modes: Mode[] = [
    {
      id: 'prod',
      label: 'Production',
      implName: 'PostgresStore',
      implDetail: 'Reads and writes rows in a real database over the network.',
      edgeNote: 'Real I/O at the edge',
      say: 'Your core Service depends only on the small UserStore interface. In production, it talks to a real database.',
    },
    {
      id: 'fake',
      label: 'Test with Fake',
      implName: 'fakeStore',
      implDetail: 'Stores emails in map[string]bool in memory. Rejects duplicates like the real store.',
      edgeNote: 'Working in-memory behaviour',
      say: 'A fake is a real implementation backed by memory instead of I/O. It tests what Register does, not which methods it called.',
    },
    {
      id: 'mock',
      label: 'Test with Mock',
      implName: 'mockStore',
      implDetail: 'Returns fixed values and records call names: ["Exists", "Save"].',
      edgeNote: 'Asserts internal call sequence',
      say: 'A mock checks how Service talks to UserStore. If you refactor Register to call Save directly, the test fails even though the feature still works.',
    },
  ];

  let at = $state(1);
  const cur = $derived(modes[at]);
</script>

<div class="board">
  <div class="row" role="group" aria-label="Dependency mode">
    {#each modes as m, i}
      <button type="button" aria-pressed={at === i} onclick={() => (at = i)}>
        {m.label}
      </button>
    {/each}
  </div>

  <div class="arch" aria-live="polite">
    <div class="box">
      <span class="k">Core logic</span>
      <span class="mono title">Service.Register(email)</span>
    </div>

    <div class="arrow">
      <span class="mono iface">UserStore</span>
      <span class="edge">{cur.edgeNote}</span>
    </div>

    <div class="box impl" class:paper={cur.id === 'fake'}>
      <span class="k" class:dark={cur.id === 'fake'}>Implementation</span>
      <span class="mono title">{cur.implName}</span>
      <span class="detail" class:dark={cur.id === 'fake'}>{cur.implDetail}</span>
    </div>
  </div>

  <p class="say" aria-live="polite">{cur.say}</p>
</div>

<style>
  .arch {
    display: grid;
    grid-template-columns: 1fr auto 1fr;
    gap: 0.75rem;
    align-items: center;
  }
  @media (max-width: 620px) {
    .arch {
      grid-template-columns: 1fr;
    }
  }
  .box {
    background: var(--panel);
    border: 1.5px solid var(--line);
    border-radius: var(--radius-s);
    padding: 0.85rem;
    display: grid;
    gap: 0.3rem;
  }
  .box.paper {
    border-color: var(--paper);
  }
  .k {
    font-size: 0.8rem;
    color: var(--soft);
  }
  .k.dark {
    color: var(--paper-ink);
    opacity: 0.75;
  }
  .title {
    font-weight: 700;
  }
  .detail {
    font-size: 0.9rem;
    color: var(--soft);
    font-weight: 400;
    font-family: var(--text);
  }
  .detail.dark {
    color: var(--paper-ink);
  }
  .arrow {
    display: grid;
    gap: 0.25rem;
    text-align: center;
    padding: 0.4rem 0.6rem;
    border: 1.5px dashed var(--good);
    border-radius: var(--radius-s);
  }
  .iface {
    color: var(--good);
    font-weight: 700;
  }
  .edge {
    font-size: 0.8rem;
    color: var(--soft);
  }
</style>
