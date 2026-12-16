<script lang="ts">
  // Two commands with the sandbox off and on. The two rows are from the sandboxing page of the documentation (Linux wording).
  let on = $state(false);
  let c = $state(0);
  const cmds = [
    { text: 'touch notes.txt', off: 'Creates the file in the project folder', on: 'Creates the file in the project folder' },
    { text: 'touch ~/notes.txt', off: 'Creates the file in your home folder', on: 'Fails with Read-only file system (Linux and WSL2) or Operation not permitted (macOS)' },
  ];
</script>
<div class="board">
  <p class="say">Both commands passed the permission check. Now the sandbox decides.</p>
  <div class="row" role="group" aria-label="Sandbox">
    <button type="button" aria-pressed={!on} onclick={() => (on = false)}>Sandbox off</button>
    <button type="button" aria-pressed={on} onclick={() => (on = true)}>Sandbox on</button>
  </div>
  <div class="row" role="group" aria-label="Command">
    {#each cmds as x, i}<button type="button" aria-pressed={c === i} onclick={() => (c = i)}>{x.text}</button>{/each}
  </div>
  <p class="paper say" aria-live="polite"><code>{cmds[c].text}</code>: {on ? cmds[c].on : cmds[c].off}.</p>
</div>
