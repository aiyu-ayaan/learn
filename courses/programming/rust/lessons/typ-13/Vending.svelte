<script lang="ts">
  import { next, type Action, type Machine } from './machine.ts';
  const actions: { text: string; action: Action }[] = [
    { text: 'Insert(100)', action: { type: 'Insert', coin: 100 } },
    { text: 'Insert(200)', action: { type: 'Insert', coin: 200 } },
    { text: 'Choose(Water)', action: { type: 'Choose', item: 'Water' } },
    { text: 'Choose(Juice)', action: { type: 'Choose', item: 'Juice' } },
    { text: 'Take', action: { type: 'Take' } },
  ];
  let machine = $state.raw<Machine>({ state: 'Ready' });
  let say = $state('The machine waits for a coin. Water costs 100, juice costs 250.');
  const show = (m: Machine) => (m.state === 'Ready' ? 'Ready' : m.state === 'Paid' ? `Paid(${m.sum})` : `Sold { item: ${m.item}, change: ${m.change} }`);
  function act(text: string, action: Action) {
    const before = machine;
    machine = next(before, action);
    say = machine === before ? `${text} means nothing in the state ${show(before)}. The last arm returns the state unchanged.` : `${text} turned ${show(before)} into ${show(machine)}.`;
  }
</script>
<div class="board">
  <ol>{#each ['Ready', 'Paid', 'Sold'] as s}<li class="mono" aria-current={machine.state === s ? 'step' : undefined}>{s}</li>{/each}</ol>
  <p class="now"><span class="paper">{show(machine)}</span></p>
  <div class="row">{#each actions as a}<button type="button" class="mono" onclick={() => act(a.text, a.action)}>{a.text}</button>{/each}</div>
  <p class="say" aria-live="polite">{say}</p>
</div>
<style>
  ol { list-style: none; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 0.5rem; margin: 0; padding: 0; }
  li { margin: 0 !important; padding: 0.6rem; text-align: center; color: var(--off); border-bottom: 4px solid var(--line); }
  li[aria-current] { color: var(--ink); border-color: var(--good); font-weight: 700; }
  .now { min-height: 3.6rem; }
  .paper { display: inline-block; padding: 0.4rem 0.9rem; overflow-wrap: anywhere; }
</style>
