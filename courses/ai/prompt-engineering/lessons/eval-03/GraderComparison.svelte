<script lang="ts">
  const graders = [
    {
      id: 'code',
      name: 'Code-based',
      speed: 'Milliseconds',
      cost: 'Free / deterministic',
      bestFor: 'Exact labels, JSON schemas, regex, word counts',
      limit: 'Fails on valid paraphrases or tone',
      say: 'Code-based graders are fastest and 100% repeatable. Use them whenever a rule can be checked in code.',
    },
    {
      id: 'model',
      name: 'Model-based',
      speed: 'Seconds per case',
      cost: 'API tokens',
      bestFor: 'Tone, completeness, faithfulness, open-ended prose',
      limit: 'Needs a clear rubric and calibration',
      say: 'Model-based graders score nuance at scale using a rubric, but must be checked against human judgment first.',
    },
    {
      id: 'human',
      name: 'Human',
      speed: 'Minutes per case',
      cost: 'High / does not scale',
      bestFor: 'Calibrating rubrics, auditing edge cases, high-stakes review',
      limit: 'Too slow to run on every prompt edit',
      say: 'Human grading catches subtle flaws, so save it for calibrating your model grader and reviewing tricky cases.',
    },
  ];

  const tasks = [
    { label: 'Valid JSON + exact category', match: 0 },
    { label: 'Polite tone + summary quality', match: 1 },
    { label: 'Calibrating a 1–5 empathy rubric', match: 2 },
  ];

  let activeGrader = $state(0);
  let activeTask = $state(0);

  function selectTask(i: number) {
    activeTask = i;
    activeGrader = tasks[i].match;
  }
</script>

<div class="board">
  <div class="row" aria-label="Pick a grading task">
    {#each tasks as task, i}
      <button type="button" aria-pressed={activeTask === i} onclick={() => selectTask(i)}>
        {task.label}
      </button>
    {/each}
  </div>

  <div class="grid" aria-label="Three grader types">
    {#each graders as g, i}
      <button
        type="button"
        class="card"
        class:active={activeGrader === i}
        aria-pressed={activeGrader === i}
        onclick={() => (activeGrader = i)}
      >
        <div class="card-head">
          <span class="card-name">{g.name}</span>
          <span class="card-speed">{g.speed}</span>
        </div>
        <div class="card-row"><span class="k">Cost:</span> {g.cost}</div>
        <div class="card-row"><span class="k">Best for:</span> {g.bestFor}</div>
        <div class="card-row"><span class="k">Limit:</span> {g.limit}</div>
      </button>
    {/each}
  </div>

  <p class="say" aria-live="polite">{graders[activeGrader].say}</p>
</div>

<style>
  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(12rem, 1fr));
    gap: 0.6rem;
  }
  .card {
    text-align: left;
    background: var(--panel);
    border: 1.5px solid var(--line);
    border-radius: var(--radius-s);
    padding: 0.75rem 0.85rem;
    display: grid;
    gap: 0.35rem;
    align-content: start;
    cursor: pointer;
    color: var(--soft);
  }
  .card.active {
    border-color: var(--ink);
    background: var(--raised);
  }
  .card-head {
    display: flex;
    justify-content: space-between;
    gap: 0.4rem;
    align-items: baseline;
  }
  .card-name {
    font-weight: 700;
    color: var(--ink);
    font-size: 0.95rem;
  }
  .card-speed {
    font-size: 0.78rem;
    color: var(--good);
    font-weight: 600;
  }
  .card-row {
    font-size: 0.83rem;
    line-height: 1.4;
  }
  .k {
    color: var(--ink);
    font-weight: 600;
  }
</style>
