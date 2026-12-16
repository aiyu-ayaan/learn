<script lang="ts">
  type Mode = 'shape' | 'literal' | 'erase';

  let mode = $state<Mode>('shape');

  const views: Record<
    Mode,
    { leftTitle: string; left: string; rightTitle: string; right: string; badge: string; ok: boolean; say: string }
  > = {
    shape: {
      leftTitle: 'Required shape: Point',
      left: 'interface Point {\n  x: number;\n  y: number;\n}',
      rightTitle: 'Passed value: np (NamedPoint)',
      right: 'const np: NamedPoint = {\n  x: 3,\n  y: 4,\n  name: "home",\n};\ndistance(np);',
      badge: 'tsc: OK — np has x: number and y: number',
      ok: true,
      say: 'TypeScript checks structure, not the interface name. Because NamedPoint has x and y, it fits Point.',
    },
    literal: {
      leftTitle: 'Required shape: Point',
      left: 'interface Point {\n  x: number;\n  y: number;\n}',
      rightTitle: 'Fresh object literal',
      right: 'distance({\n  x: 3,\n  y: 4,\n  name: "home",\n});',
      badge: "tsc: TS2353 — 'name' does not exist in type 'Point'",
      ok: false,
      say: 'A fresh object literal gets an extra check for unknown properties, because a typo like name is usually a mistake.',
    },
    erase: {
      leftTitle: 'TypeScript source (compile time)',
      left: 'interface Point { x: number; y: number; }\nfunction distance(p: Point): number {\n  return Math.hypot(p.x, p.y);\n}',
      rightTitle: 'JavaScript output (runtime)',
      right: 'function distance(p) {\n  return Math.hypot(p.x, p.y);\n}',
      badge: 'Node: runs plain JS — Point and : number are gone',
      ok: true,
      say: 'Every interface and type annotation is erased before Node or the browser runs the code.',
    },
  };

  const now = $derived(views[mode]);
</script>

<div class="board">
  <div class="row" role="group" aria-label="TypeScript view">
    <button type="button" aria-pressed={mode === 'shape'} onclick={() => (mode = 'shape')}>
      Structural shape
    </button>
    <button type="button" aria-pressed={mode === 'literal'} onclick={() => (mode = 'literal')}>
      Fresh literal
    </button>
    <button type="button" aria-pressed={mode === 'erase'} onclick={() => (mode = 'erase')}>
      Type erasure
    </button>
  </div>

  <div class="cols">
    <div class="card">
      <p class="lbl">{now.leftTitle}</p>
      <pre>{now.left}</pre>
    </div>
    <div class="card">
      <p class="lbl">{now.rightTitle}</p>
      <pre>{now.right}</pre>
    </div>
  </div>

  <p class="status mono" class:bad={!now.ok} aria-live="polite">{now.badge}</p>
  <p class="say" aria-live="polite">{now.say}</p>
</div>

<style>
  .cols {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr));
    gap: 0.75rem;
  }
  .card {
    border: 1.5px solid var(--line);
    border-radius: var(--radius-s);
    padding: 0.75rem 0.9rem;
    background: var(--panel);
    display: grid;
    gap: 0.45rem;
    align-content: start;
  }
  .lbl {
    font-size: 0.82rem;
    color: var(--soft);
  }
  pre {
    margin: 0;
    line-height: 1.5;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
  }
  .status {
    padding: 0.45rem 0.7rem;
    border-radius: 5px;
    border: 1.5px solid var(--good);
    font-size: 0.9rem;
  }
  .status.bad {
    border-color: #f08c7e;
  }
</style>
