<script lang="ts">
  const shapes = [
    { name: 'Function<T, R>', sig: 'R apply(T t)', shape: 'T  -->  R', say: 'Takes one value of type T and returns a value of type R.' },
    { name: 'Predicate<T>', sig: 'boolean test(T t)', shape: 'T  -->  boolean', say: 'Tests a value of type T and returns true or false.' },
    { name: 'Supplier<T>', sig: 'T get()', shape: '() -->  T', say: 'Takes nothing and produces a value of type T.' },
    { name: 'Consumer<T>', sig: 'void accept(T t)', shape: 'T  -->  ()', say: 'Takes a value of type T and returns nothing.' },
  ] as const;
  const inputs = [2, 3, 5] as const;
  let tab = $state<'shapes' | 'compose'>('shapes');
  let shapeAt = $state(0);
  let order = $state<'andThen' | 'compose'>('andThen');
  let x = $state(3);
  const firstStep = $derived(order === 'andThen' ? x + 1 : x * 2);
  const finalResult = $derived(order === 'andThen' ? firstStep * 2 : firstStep + 1);
</script>
<div class="board">
  <div class="row" role="group" aria-label="View">
    <button type="button" aria-pressed={tab === 'shapes'} onclick={() => (tab = 'shapes')}>Four shapes</button>
    <button type="button" aria-pressed={tab === 'compose'} onclick={() => (tab = 'compose')}>Composing</button>
  </div>

  {#if tab === 'shapes'}
    <div class="row" role="group" aria-label="Interface">
      {#each shapes as s, i}
        <button type="button" class="mono" aria-pressed={shapeAt === i} onclick={() => (shapeAt = i)}>{s.name}</button>
      {/each}
    </div>
    <div class="box paper" aria-live="polite">
      <code class="mono">{shapes[shapeAt].shape}</code>
      <span class="soft mono">{shapes[shapeAt].sig}</span>
    </div>
    <p class="say" aria-live="polite">{shapes[shapeAt].say}</p>
  {:else}
    <div class="row" role="group" aria-label="Order">
      <button type="button" class="mono" aria-pressed={order === 'andThen'} onclick={() => (order = 'andThen')}>addOne.andThen(doubleIt)</button>
      <button type="button" class="mono" aria-pressed={order === 'compose'} onclick={() => (order = 'compose')}>addOne.compose(doubleIt)</button>
    </div>
    <div class="row" role="group" aria-label="Input">
      {#each inputs as n}
        <button type="button" class="mono" aria-pressed={x === n} onclick={() => (x = n)}>x = {n}</button>
      {/each}
    </div>
    <div class="pipe" aria-live="polite">
      <span class="paper mono">{x}</span>
      <span class="soft">&rarr; {order === 'andThen' ? 'addOne' : 'doubleIt'} &rarr;</span>
      <span class="paper mono">{firstStep}</span>
      <span class="soft">&rarr; {order === 'andThen' ? 'doubleIt' : 'addOne'} &rarr;</span>
      <span class="paper mono"><b>{finalResult}</b></span>
    </div>
    <p class="say" aria-live="polite">
      {order === 'andThen'
        ? `andThen runs addOne first (${x} + 1 = ${firstStep}), then doubleIt (${firstStep} * 2 = ${finalResult}).`
        : `compose runs doubleIt first (${x} * 2 = ${firstStep}), then addOne (${firstStep} + 1 = ${finalResult}).`}
    </p>
  {/if}
</div>
<style>
  .box { padding: 0.7rem 1rem; display: flex; flex-direction: column; gap: 0.3rem; margin: 0.5rem 0; }
  .pipe { display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem; margin: 0.5rem 0; }
  .pipe .paper { padding: 0.35rem 0.65rem; }
  .soft { color: var(--soft); }
</style>
