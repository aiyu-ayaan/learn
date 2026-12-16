<script lang="ts">
  // The training loop in four stages, and the loss curve of a real run of the program in the lesson.
  const stages = [
    { name: 'Read', say: 'Take a word from the text, for example the.' },
    { name: 'Guess', say: 'The model gives a probability to every word that could come next.' },
    { name: 'Compare', say: 'The word that really came next is cat. The loss is minus the log of the probability the model gave to it. A low chance for cat gives a big loss.' },
    { name: 'Adjust', say: 'Change the numbers a little, so that cat gets a higher chance next time. Then go back to Read.' },
  ];
  // [step, loss] from a real run, every 10 steps.
  const curve: [number, number][] = [[0, 2.079], [10, 1.408], [20, 1.051], [30, 0.857], [40, 0.747], [50, 0.68], [60, 0.637], [70, 0.607], [80, 0.585], [90, 0.569], [100, 0.556], [110, 0.546], [120, 0.538], [130, 0.531], [140, 0.526], [150, 0.521], [160, 0.517], [170, 0.513], [180, 0.51], [190, 0.507], [200, 0.504]];
  let at = $state(0);
  const pts = curve.map(([s, l]) => `${20 + s * 1.5},${110 - l * 45}`).join(' ');
</script>
<div class="board">
  <ol class="loop" aria-label="The training loop">
    {#each stages as s, i}<li><button type="button" aria-pressed={at === i} aria-current={at === i ? 'step' : undefined} onclick={() => (at = i)}>{i + 1}. {s.name}</button></li>{/each}
  </ol>
  <p class="say" aria-live="polite">{stages[at].say}</p>
  <svg viewBox="0 0 340 130" role="img" aria-label="Loss falls from 2.079 at step 0 to 0.504 at step 200, quickly at first and then slowly.">
    <line x1="20" y1="110" x2="330" y2="110" stroke="var(--line)" /><line x1="20" y1="10" x2="20" y2="110" stroke="var(--line)" />
    <polyline points={pts} fill="none" stroke="var(--focus)" stroke-width="2.5" />
    <text x="24" y="20" class="t">loss 2.079</text><text x="250" y="86" class="t">0.504</text><text x="150" y="126" class="t">steps 0 to 200</text>
  </svg>
</div>
<style>
  .loop { list-style: none; margin: 0; padding: 0; display: flex; flex-wrap: wrap; gap: 0.4rem; }
  svg { width: 100%; max-width: 28rem; height: auto; } .t { font: 12px var(--code); fill: var(--soft); }
</style>
