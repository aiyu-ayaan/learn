<script lang="ts">
  // Visibility rules verified with go1.22.2: capitalised names are exported; internal/ is limited to its parent module tree.
  const views = [
    {
      name: 'From main.go',
      from: 'app/main.go',
      greetHello: true,
      greetPrefix: false,
      secretToken: true,
      say: 'main.go is inside example.com/app, so it can import internal/secret and call Token. From greet, it can only see Hello, because prefix starts with a lowercase letter.',
    },
    {
      name: 'Inside greet',
      from: 'app/greet/greet.go',
      greetHello: true,
      greetPrefix: true,
      secretToken: true,
      say: 'Files in the same package share unexported names like prefix. greet is also inside example.com/app, so internal/secret is visible to it.',
    },
    {
      name: 'Outside module',
      from: 'other/main.go',
      greetHello: true,
      greetPrefix: false,
      secretToken: false,
      say: 'example.com/other can import greet and call Hello. Importing example.com/app/internal/secret is refused by the Go toolchain.',
    },
  ];
  let at = $state(0);
  const now = $derived(views[at]);
</script>

<div class="board">
  <div class="row" role="group" aria-label="Caller location">
    {#each views as v, i}
      <button type="button" aria-pressed={at === i} onclick={() => (at = i)}>{v.name}</button>
    {/each}
  </div>

  <div class="tree">
    <div class="mod">
      <div class="head mono">example.com/app/</div>
      <div class="pkg" class:active={at === 0}>
        <span class="mono">main.go</span>
        <span class="tag">package main</span>
      </div>
      <div class="pkg" class:active={at === 1}>
        <span class="mono">greet/greet.go</span>
        <div class="syms">
          <span class="sym" class:paper={now.greetHello} class:locked={!now.greetHello}>Hello()</span>
          <span class="sym" class:paper={now.greetPrefix} class:locked={!now.greetPrefix}>prefix</span>
        </div>
      </div>
      <div class="pkg">
        <span class="mono">internal/secret/secret.go</span>
        <div class="syms">
          <span class="sym" class:paper={now.secretToken} class:locked={!now.secretToken}>Token()</span>
        </div>
      </div>
    </div>

    <div class="mod other">
      <div class="head mono">example.com/other/</div>
      <div class="pkg" class:active={at === 2}>
        <span class="mono">main.go</span>
        <span class="tag">separate module</span>
      </div>
    </div>
  </div>

  <p class="say" aria-live="polite">
    <span class="mono">{now.from}</span>: {now.say}
  </p>
</div>

<style>
  .tree { display: grid; gap: 0.75rem; }
  .mod { border: 1.5px solid var(--line); border-radius: var(--radius-s); padding: 0.75rem; display: grid; gap: 0.5rem; }
  .mod.other { border-style: dashed; }
  .head { color: var(--soft); font-size: 0.9rem; }
  .pkg { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 0.5rem; padding: 0.45rem 0.6rem; border-radius: var(--radius-s); border: 1px solid transparent; background: var(--panel); }
  .pkg.active { border-color: var(--focus); }
  .tag { color: var(--soft); font-size: 0.85rem; }
  .syms { display: flex; gap: 0.4rem; flex-wrap: wrap; }
  .sym { padding: 0.15rem 0.5rem; border-radius: 4px; font-family: var(--code); font-size: 0.85rem; }
  .sym.locked { border: 1px dashed var(--line); color: var(--off); }
</style>
