<script lang="ts">
  // The simulated board. Each timeline was printed by examples/sim.rs, a real run with rustc 1.100.1 and embedded-hal 1.0.0.
  const runs: Record<string, string> = {
    none: 'GGGGGGGGGG', 1: 'GGYRRRGGGG', 2: 'GGYRRRGGGG', 3: 'GGYRRRGGGG', 4: 'GGGYRRRGGG', 5: 'GGGGYRRRGG',
    6: 'GGGGGYRRRG', 7: 'GGGGGGYRRR', 8: 'GGGGGGGYRR', 9: 'GGGGGGGGYR', 10: 'GGGGGGGGGY',
  };
  const presses = ['none', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10'];
  const lamps = [
    { key: 'R', name: 'red', colour: '#ef4444' },
    { key: 'Y', name: 'yellow', colour: '#eab308' },
    { key: 'G', name: 'green', colour: '#22c55e' },
  ];
  let press = $state('none');
  let tick = $state(0);
  const line = $derived(runs[press]);
  const now = $derived(tick === 0 ? '' : line[tick - 1]);
  const name = (k: string) => lamps.find((l) => l.key === k)?.name ?? 'off';
  const say = $derived(
    tick === 0
      ? 'Before the first tick every pin is low, so all three lamps are off.'
      : `Tick ${tick}: ${press === String(tick) ? 'the button is pressed during this tick. ' : ''}crossing.tick() set the ${name(now)} pin high.`,
  );
</script>
<div class="board">
  <p>Press the button during tick:</p>
  <div class="row">{#each presses as p}<button type="button" class="mono" aria-pressed={press === p} onclick={() => { press = p; tick = 0; }}>{p}</button>{/each}</div>
  <div class="stage">
    <div class="pole" aria-hidden="true">
      {#each lamps as l}<span class="lamp" style:background={now === l.key ? l.colour : 'transparent'} style:border-color={l.colour}></span>{/each}
    </div>
    <ol class="strip" aria-label="The lamp after each tick">
      {#each line.split('') as c, i}<li class:at={i + 1 === tick} class:past={i + 1 < tick} class="mono">{i + 1 <= tick ? c : '·'}</li>{/each}
    </ol>
  </div>
  <div class="row">
    <button type="button" onclick={() => (tick = Math.min(10, tick + 1))} disabled={tick === 10}>Next tick</button>
    <button type="button" onclick={() => (tick = 0)} disabled={tick === 0}>Start again</button>
  </div>
  <p class="say" aria-live="polite">{say}</p>
</div>
<style>
  .stage { display: flex; gap: 1.5rem; align-items: center; flex-wrap: wrap; }
  .pole { display: flex; flex-direction: column; gap: 0.5rem; padding: 0.6rem; border-radius: var(--radius-s); background: var(--raised); }
  .lamp { width: 2.2rem; height: 2.2rem; border-radius: 50%; border: 3px solid; }
  .strip { display: flex; flex-wrap: wrap; gap: 0.35rem; list-style: none; padding: 0; margin: 0; }
  .strip li { width: 2rem; height: 2rem; display: grid; place-items: center; border-radius: var(--radius-s); background: var(--panel); color: var(--soft); }
  .strip li.past { color: var(--ink); }
  .strip li.at { color: var(--ink); outline: 2px solid var(--ink); }
</style>
