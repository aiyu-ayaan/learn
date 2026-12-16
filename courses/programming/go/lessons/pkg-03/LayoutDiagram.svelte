<script lang="ts">
  // Layouts follow https://go.dev/doc/modules/layout; import cycle error verified with go1.22.2.
  const views = [
    {
      name: 'cmd + internal',
      tree: [
        { path: 'go.mod', note: 'module example.com/layout', ok: true },
        { path: 'cmd/app/main.go', note: 'package main — builds the app binary', ok: true },
        { path: 'internal/store/store.go', note: 'package store — shared logic', ok: true },
      ],
      flow: 'cmd/app  -->  internal/store',
      say: 'Each binary lives under cmd/<name>. Shared packages live in internal/ so external modules cannot import them.',
    },
    {
      name: 'Import cycle (refused)',
      tree: [
        { path: 'a/a.go', note: 'imports example.com/cycle/b', ok: false },
        { path: 'b/b.go', note: 'imports example.com/cycle/a', ok: false },
        { path: 'main.go', note: 'imports example.com/cycle/a', ok: false },
      ],
      flow: 'a  -->  b  -->  a  (import cycle not allowed)',
      say: 'Go forbids cycles in the import graph. Because a imports b and b imports a, neither can be compiled first.',
    },
    {
      name: 'Cycle broken',
      tree: [
        { path: 'model/model.go', note: 'shared types, no imports of a or b', ok: true },
        { path: 'a/a.go', note: 'imports model', ok: true },
        { path: 'b/b.go', note: 'imports model', ok: true },
      ],
      flow: 'a  -->  model  <--  b',
      say: 'Move the shared types or interfaces into a third package, or merge a and b into one package. Now the graph has no cycle.',
    },
  ];

  let at = $state(0);
  const now = $derived(views[at]);
</script>

<div class="board">
  <div class="row" role="group" aria-label="Project structure">
    {#each views as v, i}
      <button type="button" aria-pressed={at === i} onclick={() => (at = i)}>{v.name}</button>
    {/each}
  </div>

  <div class="diagram">
    {#each now.tree as item}
      <div class="node" class:bad={!item.ok}>
        <span class="mono path" class:paper={item.ok}>{item.path}</span>
        <span class="note">{item.note}</span>
      </div>
    {/each}
    <div class="flow mono" class:bad-flow={!now.tree[0].ok}>{now.flow}</div>
  </div>

  <p class="say" aria-live="polite">{now.say}</p>
</div>

<style>
  .diagram { display: grid; gap: 0.55rem; }
  .node { display: flex; flex-wrap: wrap; align-items: center; gap: 0.6rem; padding: 0.5rem 0.7rem; border-radius: var(--radius-s); background: var(--panel); border: 1.5px solid var(--line); }
  .node.bad { border-style: dashed; }
  .path { padding: 0.15rem 0.5rem; border-radius: 4px; font-size: 0.88rem; }
  .note { color: var(--soft); font-size: 0.9rem; }
  .flow { padding: 0.55rem 0.7rem; border-radius: var(--radius-s); border: 1px solid var(--line); font-size: 0.9rem; color: var(--good); }
  .flow.bad-flow { color: var(--mut-on-mat); border-style: dashed; }
</style>
