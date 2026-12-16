<script lang="ts">
  type State = 'mounted' | 'detached' | 'listener' | 'cleaned';

  let state = $state<State>('mounted');

  const states: {
    id: State;
    label: string;
    dom: string;
    jsRefs: string[];
    gc: 'alive' | 'freed';
    say: string;
  }[] = [
    {
      id: 'mounted',
      label: '1. Panel mounted',
      dom: '<div id="panel"> (in document)',
      jsRefs: ['cachedNode -> #panel', 'bus.on("tick", onTick) -> bigData[1000]'],
      gc: 'alive',
      say: 'While the panel is on the page, both the DOM tree and your JavaScript variables point to it.',
    },
    {
      id: 'detached',
      label: '2. Removed from DOM (leaked)',
      dom: 'Removed from document',
      jsRefs: ['cachedNode -> #panel (still held!)', 'bus.on("tick", onTick) -> bigData[1000]'],
      gc: 'alive',
      say: 'Calling panel.remove() takes it off the screen, but cachedNode still points to it—making it a detached DOM node.',
    },
    {
      id: 'listener',
      label: '3. Forgotten listener (leaked)',
      dom: 'Removed from document',
      jsRefs: ['cachedNode = null', 'bus.on("tick", onTick) -> bigData[1000] (still held!)'],
      gc: 'alive',
      say: 'Even after clearing cachedNode, the event listener on bus still holds onTick, which closes over bigData.',
    },
    {
      id: 'cleaned',
      label: '4. Unsubscribed & cleared',
      dom: 'Removed from document',
      jsRefs: ['cachedNode = null', 'bus.off("tick", onTick)'],
      gc: 'freed',
      say: 'With no references left from the DOM or event listeners, the garbage collector can finally free the panel and bigData.',
    },
  ];

  const current = $derived(states.find((s) => s.id === state)!);
</script>

<div class="board">
  <div class="row">
    {#each states as s}
      <button type="button" class="mono" aria-pressed={state === s.id} onclick={() => (state = s.id)}>
        {s.label}
      </button>
    {/each}
  </div>

  <div class="mem" role="region" aria-label="Memory retention simulation">
    <div class="card">
      <span class="label">DOM tree</span>
      <span class="mono">{current.dom}</span>
    </div>
    <div class="card">
      <span class="label">JavaScript references</span>
      {#each current.jsRefs as ref}
        <span class="mono">{ref}</span>
      {/each}
    </div>
    <div class="card" class:freed={current.gc === 'freed'} class:leaked={current.gc === 'alive'}>
      <span class="label">Garbage collector</span>
      <span class="mono">
        {current.gc === 'freed' ? 'Reachable: no -> memory freed' : 'Reachable: yes -> stays in memory'}
      </span>
    </div>
  </div>

  <p class="say" aria-live="polite">{current.say}</p>
</div>

<style>
  .mem {
    display: grid;
    gap: 0.6rem;
    padding: 0.5rem 0;
  }
  .card {
    background: var(--raised);
    border: 1px solid var(--line);
    border-radius: 0.5rem;
    padding: 0.65rem 0.75rem;
    display: grid;
    gap: 0.25rem;
    font-size: 0.9rem;
  }
  .label {
    color: var(--soft);
    font-size: 0.8rem;
  }
  .freed {
    border-color: var(--good);
  }
  .leaked {
    border-color: #f87171;
  }
</style>
