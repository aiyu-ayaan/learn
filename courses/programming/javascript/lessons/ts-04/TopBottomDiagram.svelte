<script lang="ts">
  type EdgeType = 'unknown' | 'any' | 'never';

  let selected = $state<EdgeType>('unknown');

  const details: Record<
    EdgeType,
    {
      role: string;
      assignIn: string;
      assignOut: string;
      methodCall: string;
      say: string;
    }
  > = {
    unknown: {
      role: 'Safe top type — could be anything',
      assignIn: 'Accepts every type (string, number, object...)',
      assignOut: 'Only assigns to unknown or any until narrowed',
      methodCall: "tsc: TS18046 ('value' is of type 'unknown')",
      say: 'unknown forces you to check the value with typeof, in, or a guard before using it.',
    },
    any: {
      role: 'Escape hatch — turns off type checking',
      assignIn: 'Accepts every type without checking',
      assignOut: 'Assigns to any typed variable without checking',
      methodCall: 'tsc: allows it; Node may throw TypeError at runtime',
      say: 'any disables the type checker in both directions, so bugs slip through to runtime.',
    },
    never: {
      role: 'Bottom type — no value can ever exist',
      assignIn: 'Accepts nothing (except another never)',
      assignOut: 'Assigns to every type (unreachable code)',
      methodCall: 'Used for functions that always throw or exhausted switch branches',
      say: 'never represents an impossible state. Passing an exhausted switch variable to never proves every case was handled.',
    },
  };

  const now = $derived(details[selected]);
</script>

<div class="board">
  <div class="row" role="group" aria-label="Select edge type">
    <button type="button" class="mono" aria-pressed={selected === 'unknown'} onclick={() => (selected = 'unknown')}>
      unknown
    </button>
    <button type="button" class="mono" aria-pressed={selected === 'any'} onclick={() => (selected = 'any')}>
      any
    </button>
    <button type="button" class="mono" aria-pressed={selected === 'never'} onclick={() => (selected = 'never')}>
      never
    </button>
  </div>

  <div class="lattice">
    <div class="tier">
      <button
        type="button"
        class="node mono"
        class:active={selected === 'unknown'}
        onclick={() => (selected = 'unknown')}
      >
        unknown (top)
      </button>
      <button
        type="button"
        class="node mono hatch"
        class:active={selected === 'any'}
        onclick={() => (selected = 'any')}
      >
        any (unchecked)
      </button>
    </div>

    <div class="mid mono">string &nbsp;|&nbsp; number &nbsp;|&nbsp; boolean &nbsp;|&nbsp; object</div>

    <div class="tier">
      <button
        type="button"
        class="node mono"
        class:active={selected === 'never'}
        onclick={() => (selected = 'never')}
      >
        never (bottom)
      </button>
    </div>
  </div>

  <div class="facts">
    <div><span class="lbl">Role</span><span>{now.role}</span></div>
    <div><span class="lbl">Assign into it</span><span>{now.assignIn}</span></div>
    <div><span class="lbl">Assign out of it</span><span>{now.assignOut}</span></div>
    <div><span class="lbl">value.toUpperCase()</span><span class="mono">{now.methodCall}</span></div>
  </div>

  <p class="say" aria-live="polite">{now.say}</p>
</div>

<style>
  .lattice {
    display: grid;
    gap: 0.6rem;
    justify-items: center;
    padding: 0.75rem;
    border: 1.5px solid var(--line);
    border-radius: var(--radius-s);
    background: var(--panel);
  }
  .tier {
    display: flex;
    flex-wrap: wrap;
    gap: 0.6rem;
    justify-content: center;
  }
  .node {
    padding: 0.4rem 0.8rem;
    border-radius: 5px;
    border: 1.5px solid var(--line);
    background: var(--raised);
    color: var(--ink);
  }
  .node.active {
    border-color: var(--good);
    font-weight: 700;
  }
  .node.hatch {
    border-style: dashed;
  }
  .mid {
    font-size: 0.85rem;
    color: var(--soft);
    text-align: center;
    padding: 0.35rem 0.6rem;
    border-top: 1px solid var(--line);
    border-bottom: 1px solid var(--line);
    width: 100%;
  }
  .facts {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(12rem, 1fr));
    gap: 0.5rem;
    border: 1.5px solid var(--line);
    border-radius: var(--radius-s);
    padding: 0.75rem 0.9rem;
    background: var(--panel);
    font-size: 0.9rem;
  }
  .facts > div {
    display: grid;
    gap: 0.15rem;
    align-content: start;
  }
  .lbl {
    font-size: 0.78rem;
    color: var(--soft);
  }
</style>
