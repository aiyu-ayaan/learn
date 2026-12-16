<script lang="ts">
  // Which surface fits which need. The rows come from the platforms page of the documentation.
  const rows = [
    { need: 'I work in a terminal, script things, or use a remote server', where: 'CLI', gets: 'The full feature set. Scripting and the Agent SDK are CLI-only.' },
    { need: 'I want to review diffs visually and run sessions side by side', where: 'Desktop', gets: 'A diff viewer, app preview, and parallel sessions.' },
    { need: 'I work inside VS Code and do not want to switch to a terminal', where: 'VS Code', gets: 'Inline diffs, an integrated terminal, and file context.' },
    { need: 'I work in IntelliJ, PyCharm, WebStorm or another JetBrains IDE', where: 'JetBrains', gets: 'A diff viewer, selection sharing, and a terminal session.' },
    { need: 'I have a long task that needs little steering, or work that should go on while I am offline', where: 'Web', gets: 'Cloud sessions, Anthropic-managed by default, that continue after you disconnect.' },
    { need: 'I want to start and watch tasks while away from my computer', where: 'Mobile', gets: 'Cloud sessions from the Claude app, and Remote Control for local sessions.' },
  ];
  let at = $state(0);
  const now = $derived(rows[at]);
</script>
<div class="board">
  <p class="say">Choose the sentence that sounds like you.</p>
  <ul class="needs">
    {#each rows as r, i}<li><button type="button" aria-pressed={at === i} onclick={() => (at = i)}>{r.need}</button></li>{/each}
  </ul>
  <p class="paper answer" aria-live="polite"><b>{now.where}</b><br />{now.gets}</p>
</div>
<style>
  .needs { list-style: none; margin: 0; padding: 0; display: grid; gap: 0.4rem; } .needs button { width: 100%; text-align: left; }
  .answer { padding: 0.6rem 0.8rem; margin: 0; }
</style>
