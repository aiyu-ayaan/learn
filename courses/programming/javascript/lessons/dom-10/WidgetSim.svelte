<script lang="ts">
  let kind = $state<'div' | 'button'>('div');
  let expanded = $state(false);
  let lastKey = $state('None yet');

  function handleButtonKey(e: KeyboardEvent) {
    lastKey = e.key;
  }

  const say = $derived(
    kind === 'div'
      ? 'A plain <div> is skipped by Tab, ignores Enter and Space, and has no button role for screen readers.'
      : 'A native <button> is focusable by Tab, activates on Enter and Space, and announces aria-expanded.'
  );
</script>

<div class="board">
  <div class="row">
    <button type="button" class="mono" aria-pressed={kind === 'div'} onclick={() => (kind = 'div')}>
      &lt;div class="btn"&gt;
    </button>
    <button type="button" class="mono" aria-pressed={kind === 'button'} onclick={() => (kind = 'button')}>
      &lt;button aria-expanded&gt;
    </button>
  </div>

  <div class="box">
    <div class="kv"><span>Tab focusable?</span><strong class="mono">{kind === 'button' ? 'Yes' : 'No'}</strong></div>
    <div class="kv"><span>Enter / Space triggers click?</span><strong class="mono">{kind === 'button' ? 'Yes (built-in)' : 'No'}</strong></div>
    <div class="kv"><span>Role</span><strong class="mono">{kind === 'button' ? 'button' : 'none (generic)'}</strong></div>
    <div class="kv">
      <span>Try it</span>
      {#if kind === 'button'}
        <button
          type="button"
          class="demo-btn"
          aria-expanded={expanded}
          onclick={() => (expanded = !expanded)}
          onkeydown={handleButtonKey}
        >
          Details ({expanded ? 'open' : 'closed'})
        </button>
      {:else}
        <span class="fake-btn">Details (unfocusable div)</span>
      {/if}
    </div>
    {#if kind === 'button'}
      <div class="kv"><span>Last key pressed</span><span class="mono">{lastKey}</span></div>
    {/if}
  </div>

  <p class="say" aria-live="polite">{say}</p>
</div>

<style>
  .box {
    border: 1.5px solid var(--line);
    border-radius: var(--radius-s);
    padding: 0.75rem 0.9rem;
    background: var(--panel);
    display: grid;
    gap: 0.55rem;
  }
  .kv {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    gap: 0.5rem;
    border-top: 1px solid var(--line);
    padding-top: 0.45rem;
  }
  .kv:first-child { border-top: 0; padding-top: 0; }
  .kv > span:first-child { color: var(--soft); font-size: 0.9rem; }
  .fake-btn {
    padding: 0.35rem 0.75rem;
    border: 1px dashed var(--line);
    border-radius: var(--radius-s);
    color: var(--soft);
  }
  .demo-btn {
    background: var(--paper);
    color: var(--paper-ink);
    border-color: var(--paper);
  }
</style>
