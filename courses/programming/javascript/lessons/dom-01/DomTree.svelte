<script lang="ts">
  type Mode = 'all' | 'elements' | 'one' | 'many';

  let mode = $state<Mode>('all');

  const modes: { id: Mode; label: string; say: string }[] = [
    {
      id: 'all',
      label: 'childNodes (5)',
      say: 'childNodes counts every node under #menu, including the 3 #text nodes from line breaks and spaces.',
    },
    {
      id: 'elements',
      label: 'children (2)',
      say: 'children skips #text nodes and returns only the 2 element nodes: both <li> tags.',
    },
    {
      id: 'one',
      label: "querySelector('#menu li')",
      say: 'querySelector stops at the first matching element and returns it directly, or null if none match.',
    },
    {
      id: 'many',
      label: "querySelectorAll('#menu li')",
      say: 'querySelectorAll returns a NodeList of every matching element (length 2).',
    },
  ];

  const current = $derived(modes.find((m) => m.id === mode)!);

  interface TreeNode {
    id: string;
    kind: 'element' | 'text';
    label: string;
    depth: number;
    firstMatch?: boolean;
    allMatch?: boolean;
  }

  const nodes: TreeNode[] = [
    { id: 'ul', kind: 'element', label: '<ul id="menu">', depth: 0 },
    { id: 't1', kind: 'text', label: '#text "\\n  "', depth: 1 },
    { id: 'li1', kind: 'element', label: '<li>', depth: 1, firstMatch: true, allMatch: true },
    { id: 't1a', kind: 'text', label: '#text "Tea"', depth: 2 },
    { id: 't2', kind: 'text', label: '#text "\\n  "', depth: 1 },
    { id: 'li2', kind: 'element', label: '<li>', depth: 1, allMatch: true },
    { id: 't2a', kind: 'text', label: '#text "Coffee"', depth: 2 },
    { id: 't3', kind: 'text', label: '#text "\\n"', depth: 1 },
  ];

  function isHighlighted(n: TreeNode): boolean {
    if (mode === 'all') return n.depth === 1;
    if (mode === 'elements') return n.depth === 1 && n.kind === 'element';
    if (mode === 'one') return Boolean(n.firstMatch);
    return Boolean(n.allMatch);
  }
</script>

<div class="board">
  <div class="row">
    {#each modes as m}
      <button type="button" class="mono" aria-pressed={mode === m.id} onclick={() => (mode = m.id)}>
        {m.label}
      </button>
    {/each}
  </div>

  <div class="tree" role="region" aria-label="DOM tree diagram">
    {#each nodes as n}
      <div
        class="node mono"
        class:hit={isHighlighted(n)}
        class:text-node={n.kind === 'text'}
        style:margin-left="{n.depth * 1.4}rem"
      >
        <span class="tag">{n.kind === 'element' ? 'Element' : 'Text'}</span>
        <span>{n.label}</span>
      </div>
    {/each}
  </div>

  <p class="say" aria-live="polite">{current.say}</p>
</div>

<style>
  .tree {
    display: grid;
    gap: 0.45rem;
  }
  .node {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem;
    padding: 0.45rem 0.7rem;
    border: 1.5px solid var(--line);
    border-radius: var(--radius-s);
    background: var(--panel);
    font-size: 0.92rem;
  }
  .node.text-node {
    border-style: dashed;
    color: var(--soft);
  }
  .node.hit {
    background: var(--paper);
    color: var(--paper-ink);
    border-color: var(--paper);
    font-weight: 700;
  }
  .tag {
    font-size: 0.75rem;
    padding: 0.1rem 0.4rem;
    border-radius: 4px;
    border: 1px solid currentColor;
    opacity: 0.85;
  }
</style>
