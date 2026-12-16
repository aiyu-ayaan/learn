<script lang="ts">
  type Pair = 'esm-cjs' | 'cjs-esm-sync' | 'cjs-esm-async' | 'dynamic';

  let mode = $state<Pair>('esm-cjs');

  const modes: {
    id: Pair;
    label: string;
    from: string;
    fromKind: string;
    to: string;
    toKind: string;
    arrow: string;
    status: 'ok' | 'warn' | 'err';
    result: string;
    say: string;
  }[] = [
    {
      id: 'esm-cjs',
      label: 'ESM imports CJS',
      from: 'app.mjs',
      fromKind: 'ES module',
      to: 'lib.cjs',
      toKind: 'CommonJS',
      arrow: "import lib from './lib.cjs'",
      status: 'ok',
      result: 'lib is module.exports',
      say: 'An ES module can always import a CommonJS file. module.exports becomes the default export.',
    },
    {
      id: 'cjs-esm-sync',
      label: 'CJS requires sync ESM',
      from: 'app.cjs',
      fromKind: 'CommonJS',
      to: 'math.mjs',
      toKind: 'Sync ESM',
      arrow: "require('./math.mjs')",
      status: 'ok',
      result: 'Returns module namespace',
      say: 'Node 22.12+ and Node 26 allow require() on an ES module as long as it has no top-level await.',
    },
    {
      id: 'cjs-esm-async',
      label: 'CJS requires async ESM',
      from: 'app.cjs',
      fromKind: 'CommonJS',
      to: 'data.mjs',
      toKind: 'Top-level await',
      arrow: "require('./data.mjs')",
      status: 'err',
      result: 'ERR_REQUIRE_ASYNC_MODULE',
      say: 'require() is synchronous, so it cannot wait for top-level await. Node throws ERR_REQUIRE_ASYNC_MODULE.',
    },
    {
      id: 'dynamic',
      label: 'CJS uses import()',
      from: 'app.cjs',
      fromKind: 'CommonJS',
      to: 'data.mjs',
      toKind: 'Any ES module',
      arrow: "await import('./data.mjs')",
      status: 'ok',
      result: 'Returns Promise<Module>',
      say: 'Dynamic import() returns a Promise, so it works from both CommonJS and ES modules, even with top-level await.',
    },
  ];

  const current = $derived(modes.find((m) => m.id === mode)!);
</script>

<div class="board">
  <div class="row">
    {#each modes as m}
      <button type="button" class="mono" aria-pressed={mode === m.id} onclick={() => (mode = m.id)}>
        {m.label}
      </button>
    {/each}
  </div>

  <div class="diagram" role="region" aria-label="CommonJS and ES module interoperability diagram">
    <div class="box">
      <span class="kind">{current.fromKind}</span>
      <span class="file mono">{current.from}</span>
    </div>

    <div class="edge">
      <span class="call mono">{current.arrow}</span>
      <span class="line" class:err={current.status === 'err'} aria-hidden="true">→</span>
      <span class="outcome mono" class:err={current.status === 'err'}>{current.result}</span>
    </div>

    <div class="box">
      <span class="kind">{current.toKind}</span>
      <span class="file mono">{current.to}</span>
    </div>
  </div>

  <p class="say" aria-live="polite">{current.say}</p>
</div>

<style>
  .diagram {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1.4fr) minmax(0, 1fr);
    gap: 0.75rem;
    align-items: center;
    padding: 0.75rem 0;
  }
  .box {
    background: var(--raised);
    border: 1px solid var(--line);
    border-radius: 0.5rem;
    padding: 0.75rem;
    display: grid;
    gap: 0.25rem;
  }
  .kind {
    color: var(--soft);
    font-size: 0.85rem;
  }
  .file {
    font-weight: 700;
  }
  .edge {
    display: grid;
    gap: 0.3rem;
    text-align: center;
  }
  .call {
    font-size: 0.85rem;
    color: var(--soft);
    overflow-wrap: anywhere;
  }
  .line {
    font-size: 1.4rem;
    color: var(--good);
  }
  .line.err {
    color: #f87171;
  }
  .outcome {
    font-size: 0.85rem;
    color: var(--good);
    overflow-wrap: anywhere;
  }
  .outcome.err {
    color: #f87171;
  }
  @media (max-width: 600px) {
    .diagram {
      grid-template-columns: 1fr;
    }
  }
</style>
