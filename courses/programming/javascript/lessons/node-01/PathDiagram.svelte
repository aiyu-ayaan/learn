<script lang="ts">
  type Mode = 'dirname' | 'cwd' | 'join' | 'stream';

  let mode = $state<Mode>('dirname');

  const modes: {
    id: Mode;
    label: string;
    expr: string;
    result: string;
    say: string;
  }[] = [
    {
      id: 'dirname',
      label: 'import.meta.dirname',
      expr: "path.join(import.meta.dirname, 'note.txt')",
      result: '/app/src/note.txt',
      say: 'import.meta.dirname is always the folder of this script, no matter where you ran node from.',
    },
    {
      id: 'cwd',
      label: 'Relative path',
      expr: "readFile('note.txt', 'utf8')",
      result: '/home/ada/note.txt  (depends on process.cwd())',
      say: 'A bare relative path resolves from process.cwd() — the folder your terminal was in when you ran node.',
    },
    {
      id: 'join',
      label: 'path.join',
      expr: "path.join('/app', 'data/', '../config.json')",
      result: '/app/config.json',
      say: 'path.join normalises slashes and resolves .. segments using the separator of your operating system.',
    },
    {
      id: 'stream',
      label: 'createReadStream',
      expr: "createReadStream(file, { highWaterMark: 5 })",
      result: '"hello" -> " node" -> "\\n"',
      say: 'Streams read a file in small chunks instead of loading the whole file into memory at once.',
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

  <div class="diagram" role="region" aria-label="Path resolution diagram">
    <div class="box mono">
      <span class="tag">Terminal cwd</span>
      <span>/home/ada</span>
    </div>
    <div class="box mono" class:hit={mode === 'dirname' || mode === 'stream'}>
      <span class="tag">Script folder</span>
      <span>/app/src/index.mjs</span>
    </div>
    <div class="box mono" class:hit={mode === 'cwd'}>
      <span class="tag">Target</span>
      <span>{current.expr}</span>
    </div>
    <div class="paper mono result-box">
      <span class="tag-dark">Resolved</span>
      <span>{current.result}</span>
    </div>
  </div>

  <p class="say" aria-live="polite">{current.say}</p>
</div>

<style>
  .diagram {
    display: grid;
    gap: 0.5rem;
  }
  .box,
  .result-box {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem;
    padding: 0.5rem 0.75rem;
    border-radius: var(--radius-s);
    font-size: 0.9rem;
    overflow-wrap: anywhere;
  }
  .box {
    border: 1.5px solid var(--line);
    background: var(--panel);
  }
  .box.hit {
    border-color: var(--good);
  }
  .tag,
  .tag-dark {
    font-size: 0.75rem;
    padding: 0.1rem 0.4rem;
    border-radius: 4px;
    border: 1px solid currentColor;
    opacity: 0.85;
  }
</style>
