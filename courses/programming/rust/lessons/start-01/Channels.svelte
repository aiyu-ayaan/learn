<script lang="ts">
  const needs = [
    { need: 'Learn Rust', command: 'rustup default stable', tool: 'stable', why: 'Stable is the tested release. A new one comes out every six weeks. This course uses it everywhere.' },
    { need: 'Get the newest release', command: 'rustup update', tool: 'stable, newer', why: 'This updates every toolchain you have, and rustup itself. Old programs keep compiling.' },
    { need: 'Try an unfinished feature', command: 'rustup toolchain install nightly', tool: 'nightly, next to stable', why: 'Nightly is built every night and may change. Use it for one command with cargo +nightly, and keep stable as your default.' },
    { need: 'Match an old project', command: 'rustup toolchain install 1.99.1', tool: '1.99.1, next to stable', why: 'A toolchain can be one exact version. A file named rust-toolchain.toml makes a project choose it by itself.' },
  ];
  let at = $state(0);
</script>
<div class="board">
  <p>What do you want to do?</p>
  <div class="row">
    {#each needs as n, i}<button type="button" aria-pressed={at === i} onclick={() => (at = i)}>{n.need}</button>{/each}
  </div>
  <div aria-live="polite">
    <p class="mono command">{needs[at].command}</p>
    <dl>
      <div><dt>rustup</dt><dd>gets</dd></div>
      <div><dt>{needs[at].tool}</dt><dd>one toolchain: rustc, cargo and the standard library</dd></div>
    </dl>
    <p class="say">{needs[at].why}</p>
  </div>
</div>
<style>
  .command { font-size: 1.15rem; font-weight: 700; overflow-wrap: anywhere; }
  dl { display: flex; flex-wrap: wrap; gap: 0.75rem; margin: 1rem 0; }
  dl div { border: 1.5px solid var(--line); border-radius: var(--radius-s); padding: 0.7rem 1rem; }
  dt { font-weight: 700; } dd { margin: 0; color: var(--soft); }
</style>
