<script lang="ts">
  // Two ways to get feedback into training, as the sources describe them: from people, and from a list of principles.
  const ways = [
    { name: 'Human feedback (RLHF)', steps: ['The model writes two or more answers to the same question.', 'People rank the answers, best first.', 'A scoring model is trained on the rankings, so that better answers get higher scores.', 'The model is trained to prefer answers like the higher-ranked ones.'] },
    { name: 'A constitution (AI feedback)', steps: ['A person writes a list of rules or principles. This is the only human oversight.', 'Supervised phase: the model critiques and revises its own answers by the rules, and is trained on the revised answers.', 'RL phase: a model picks the better of two answers, by the rules.', 'A preference model is trained on those picks, and its score is the reward for reinforcement learning (RLAIF).'] },
  ];
  let way = $state(0);
  let at = $state(0);
  const now = $derived(ways[way]);
</script>
<div class="board">
  <div class="row" role="group" aria-label="Kind of feedback">
    {#each ways as w, i}<button type="button" aria-pressed={way === i} onclick={() => { way = i; at = 0; }}>{w.name}</button>{/each}
  </div>
  <ol class="flow" aria-label="Steps">
    {#each now.steps as s, i}
      <li class:on={i === at}><button type="button" aria-pressed={i === at} onclick={() => (at = i)}><span class="n">{i + 1}</span>{s}</button></li>
    {/each}
  </ol>
  <p class="say" aria-live="polite">Step {at + 1} of {now.steps.length}. {at === now.steps.length - 1 ? 'Then the loop starts again with the improved model.' : 'Next: step ' + (at + 2) + '.'}</p>
</div>
<style>
  .flow { list-style: none; margin: 0; padding: 0; display: grid; gap: 0.4rem; }
  .flow button { width: 100%; text-align: left; display: flex; gap: 0.7rem; align-items: flex-start; }
  .n { font-weight: 800; min-width: 1.2rem; }
</style>
