<script lang="ts">
  interface StepInfo {
    title: string;
    active: number;
    path: string[];
    say: string;
  }

  const modes: StepInfo[] = [
    {
      title: 'Read: @property (data descriptor)',
      active: 0,
      path: ['1. Class data descriptor (__get__ + __set__)', '2. Instance __dict__', '3. Class non-data / class attr'],
      say: 'property defines both __get__ and __set__, so Python calls celsius.__get__(t) first and never checks t.__dict__.'
    },
    {
      title: 'Write: t.celsius = 100',
      active: 0,
      path: ['1. Class data descriptor (__set__)', '2. Write directly to t.__dict__'],
      say: 'Because celsius is a data descriptor, assignment runs the @celsius.setter method instead of writing to t.__dict__.'
    },
    {
      title: 'Write: t.fahrenheit = 72 (no setter)',
      active: 0,
      path: ['1. Class data descriptor (__set__ raises)', '2. Write directly to t.__dict__'],
      say: 'Even without a setter, property still has __set__. It runs first and raises AttributeError.'
    },
    {
      title: 'Read: non-data descriptor + __dict__',
      active: 1,
      path: ['1. Class data descriptor (none)', '2. Instance __dict__ (wins!)', '3. Class non-data descriptor (__get__ only)'],
      say: 'A descriptor with only __get__ loses to an entry with the same name in the instance __dict__.'
    }
  ];

  let at = $state(0);
  const current = $derived(modes[at]);
</script>

<div class="board">
  <div class="row">
    {#each modes as m, i}
      <button type="button" aria-pressed={at === i} onclick={() => (at = i)}>
        {m.title}
      </button>
    {/each}
  </div>

  <div class="chain" role="list" aria-label="Attribute lookup order">
    {#each current.path as step, i}
      <div class="box" class:paper={i === current.active} role="listitem">
        <span class="mono">{step}</span>
      </div>
    {/each}
  </div>

  <p class="say" aria-live="polite">{current.say}</p>
</div>

<style>
  .chain {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }
  .box {
    border: 1.5px dashed var(--line);
    border-radius: 6px;
    padding: 0.65rem 0.85rem;
    color: var(--soft);
  }
  .box.paper {
    border-style: solid;
    border-color: var(--paper);
    font-weight: 700;
  }
</style>
