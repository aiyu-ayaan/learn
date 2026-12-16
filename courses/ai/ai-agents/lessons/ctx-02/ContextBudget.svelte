<script lang="ts">
  // Interactive token budget simulator matching the numbers in ctx-02.
  const limit = 1000;
  const fixed = [
    { name: 'system', tokens: 120 },
    { name: 'tools', tokens: 150 },
    { name: 'messages', tokens: 90 },
  ];
  const ruleOptions = [
    { label: 'Short rules (80)', tokens: 80 },
    { label: 'Long rules (220)', tokens: 220 },
  ];
  const logOptions = [
    { label: 'Log tail (60)', tokens: 60 },
    { label: 'Medium log (420)', tokens: 420 },
    { label: 'Full log (700)', tokens: 700 },
  ];

  let rulesTokens = $state(80);
  let logTokens = $state(420);

  const parts = $derived([
    fixed[0],
    { name: 'rules', tokens: rulesTokens },
    fixed[1],
    fixed[2],
    { name: 'test_log', tokens: logTokens },
  ]);
  const used = $derived(parts.reduce((sum, p) => sum + p.tokens, 0));
  const over = $derived(used > limit);
  const statusText = $derived(
    over
      ? `Over limit: ${used} of ${limit} tokens used (over by ${used - limit}).`
      : `Fits: ${used} of ${limit} tokens used (${limit - used} left).`,
  );
</script>

<div class="board">
  <div class="row" role="group" aria-label="Instruction file size">
    <span>Rules</span>
    {#each ruleOptions as opt}
      <button type="button" aria-pressed={rulesTokens === opt.tokens} onclick={() => (rulesTokens = opt.tokens)}>
        {opt.label}
      </button>
    {/each}
  </div>
  <div class="row" role="group" aria-label="Test log size">
    <span>Test log</span>
    {#each logOptions as opt}
      <button type="button" aria-pressed={logTokens === opt.tokens} onclick={() => (logTokens = opt.tokens)}>
        {opt.label}
      </button>
    {/each}
  </div>

  <ul class="bars" aria-live="polite">
    {#each parts as part}
      <li>
        <span class="mono">{part.name}</span>
        <span class="track">
          <span class="bar" style:width="{Math.min(100, (part.tokens / limit) * 100)}%"></span>
        </span>
        <span class="mono">{part.tokens}</span>
      </li>
    {/each}
  </ul>

  <p class="say total" class:over aria-live="polite">
    <strong>{over ? 'Over limit' : 'Within limit'}:</strong> {statusText}
  </p>
</div>

<style>
  .row span:first-child { color: var(--soft); min-width: 4.5rem; }
  .bars { list-style: none; margin: 0; padding: 0; display: grid; gap: 0.5rem; }
  .bars li { display: grid; grid-template-columns: 5.5rem minmax(0, 1fr) 3.5rem; gap: 0.6rem; align-items: center; }
  .track { background: var(--raised); border-radius: 3px; height: 0.8rem; overflow: hidden; }
  .bar { display: block; height: 100%; background: var(--focus); border-radius: 3px; transition: width 0.15s; }
  .total.over { color: #ff9f9f; }
  @media (prefers-reduced-motion: reduce) { .bar { transition: none; } }
</style>
