<script lang="ts">
  // What /branch copies. The rules come from the sessions page of the documentation.
  const shared = ['Add a login form', 'Use REST for the API', 'Write the tests'];
  let original = $state<string[]>([]);
  let branch = $state<string[]>([]);
  let branched = $state(false);
  function reset() { original = []; branch = []; branched = false; }
</script>
<div class="board">
  <p class="say">You have sent 3 prompts. Run <code>/branch try-streaming</code>, then send prompts in either session.</p>
  <div class="row">
    <button type="button" aria-pressed={branched} onclick={() => (branched = true)}>/branch try-streaming</button>
    <button type="button" disabled={!branched} onclick={() => original.push('Keep REST, add caching')}>Prompt in original</button>
    <button type="button" disabled={!branched} onclick={() => branch.push('Switch to streaming')}>Prompt in branch</button>
    <button type="button" onclick={reset}>Reset</button>
  </div>
  <div class="paper line">
    <strong>Original session</strong>{#if branched} (unchanged by the branch){/if}
    <ol>{#each shared as p}<li>{p}</li>{/each}{#each original as p}<li class="new">{p}</li>{/each}</ol>
  </div>
  {#if branched}
    <div class="paper line on" aria-live="polite">
      <strong>Branch try-streaming</strong> (new session ID, you are here)
      <ol>{#each shared as p}<li>{p}</li>{/each}{#each branch as p}<li class="new">{p}</li>{/each}</ol>
    </div>
  {/if}
  <p class="say" aria-live="polite">{branched ? 'The three shared prompts were copied. New prompts go to one session only.' : 'One session so far.'}</p>
</div>
<style>
  .line { padding: 0.5rem 0.8rem; margin: 0.5rem 0; }
  .line.on { border-left: 4px solid var(--focus); }
  ol { margin: 0.3rem 0 0; padding-left: 1.3rem; }
  .new { font-weight: 600; }
</style>
