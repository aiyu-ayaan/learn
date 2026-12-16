<script lang="ts">
  // Step order verified with go1.22.2 on pkg02 and its independent-variables variant.
  interface Step {
    where: string;
    log: string;
    say: string;
  }

  const modes: { name: string; code: string; steps: Step[] }[] = [
    {
      name: 'a depends on b',
      code: `// package helper\nvar Value = trace("helper.Value", 10)\nfunc init() { fmt.Println("helper.init") }\n\n// package main\nvar (\n\ta = trace("main.a", b+1)\n\tb = trace("main.b", helper.Value)\n)\nfunc init() { fmt.Println("main.init 1") }\nfunc init() { fmt.Println("main.init 2") }\nfunc main() { fmt.Println("main", a, b) }`,
      steps: [
        { where: 'helper.Value', log: 'helper.Value', say: 'Imported package helper is initialised first. Its variable Value is set to 10.' },
        { where: 'helper.init', log: 'helper.init', say: 'Once helper variables are ready, helper.init runs.' },
        { where: 'main.b', log: 'main.b', say: 'In main, a depends on b, so Go skips a for now and initialises b first (10).' },
        { where: 'main.a', log: 'main.a', say: 'Now b is ready, so a is initialised to b + 1 (11).' },
        { where: 'main.init 1', log: 'main.init 1', say: 'All package variables in main are ready. The first init runs.' },
        { where: 'main.init 2', log: 'main.init 2', say: 'Multiple init functions in the same package run in declaration order.' },
        { where: 'main()', log: 'main 11 10', say: 'Finally, main() starts with a = 11 and b = 10.' },
      ],
    },
    {
      name: 'a is independent',
      code: `// package helper\nvar Value = trace("helper.Value", 10)\nfunc init() { fmt.Println("helper.init") }\n\n// package main\nvar (\n\ta = trace("main.a", 1)\n\tb = trace("main.b", helper.Value)\n)\nfunc init() { fmt.Println("main.init 1") }\nfunc init() { fmt.Println("main.init 2") }\nfunc main() { fmt.Println("main", a, b) }`,
      steps: [
        { where: 'helper.Value', log: 'helper.Value', say: 'Imported package helper still runs first.' },
        { where: 'helper.init', log: 'helper.init', say: 'helper.init runs before main starts.' },
        { where: 'main.a', log: 'main.a', say: 'a does not depend on b, so Go initialises variables in declaration order: a first.' },
        { where: 'main.b', log: 'main.b', say: 'Next in declaration order is b.' },
        { where: 'main.init 1', log: 'main.init 1', say: 'First init in main runs after all package variables.' },
        { where: 'main.init 2', log: 'main.init 2', say: 'Second init runs next.' },
        { where: 'main()', log: 'main 1 10', say: 'Finally, main() starts with a = 1 and b = 10.' },
      ],
    },
  ];

  let mode = $state(0);
  let step = $state(0);
  const current = $derived(modes[mode]);
  const output = $derived(current.steps.slice(0, step + 1).map((s) => s.log).join('\n'));

  function selectMode(i: number) {
    mode = i;
    step = 0;
  }
</script>

<div class="board">
  <div class="row" role="group" aria-label="Variable dependency">
    {#each modes as m, i}
      <button type="button" aria-pressed={mode === i} onclick={() => selectMode(i)}>{m.name}</button>
    {/each}
  </div>

  <div class="split">
    <pre class="code">{current.code}</pre>
    <div class="out">
      <p class="label">Output so far (step {step + 1} of {current.steps.length})</p>
      <pre class="paper log" aria-live="polite">{output}</pre>
    </div>
  </div>

  <div class="row">
    <button type="button" disabled={step === 0} onclick={() => (step -= 1)}>Back</button>
    <button type="button" disabled={step === current.steps.length - 1} onclick={() => (step += 1)}>Next</button>
    <button type="button" onclick={() => (step = 0)}>Reset</button>
  </div>

  <p class="say" aria-live="polite">
    <span class="mono">{current.steps[step].where}</span>: {current.steps[step].say}
  </p>
</div>

<style>
  .split { display: grid; gap: 1rem; grid-template-columns: repeat(auto-fit, minmax(15rem, 1fr)); }
  .code { font-size: 0.85rem; line-height: 1.5; white-space: pre-wrap; }
  .out { display: grid; gap: 0.4rem; align-content: start; }
  .label { color: var(--soft); font-size: 0.9rem; }
  .log { padding: 0.75rem; border-radius: var(--radius-s); min-height: 10.5rem; font-size: 0.9rem; line-height: 1.5; }
  button:disabled { opacity: 0.45; cursor: default; }
</style>
