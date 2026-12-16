<script lang="ts">
  // Claude Code 2.1.348. A model of the shared task list on the agent teams page: tasks, dependencies, claiming. Not a recording.
  type Task = { id: number; name: string; needs: number[]; state: 'pending' | 'working' | 'done'; by?: string };
  const names = ['ann', 'ben', 'cy'];
  const start = (): Task[] => [
    { id: 1, name: 'Write the API', needs: [], state: 'pending' },
    { id: 2, name: 'Write the tests', needs: [1], state: 'pending' },
    { id: 3, name: 'Write the docs', needs: [], state: 'pending' },
    { id: 4, name: 'Review everything', needs: [2, 3], state: 'pending' },
  ];
  let tasks = $state<Task[]>(start());
  let round = $state(0);
  const blocked = (t: Task) => t.state === 'pending' && t.needs.some((n) => tasks[n - 1].state !== 'done');
  function tick() {
    for (const t of tasks) if (t.state === 'working') t.state = 'done';
    const busy = new Set(tasks.filter((t) => t.state === 'working').map((t) => t.by));
    for (const who of names) {
      if (busy.has(who)) continue;
      const next = tasks.find((t) => t.state === 'pending' && !blocked(t));
      if (next) { next.state = 'working'; next.by = who; }
    }
    round++;
  }
  function reset() { tasks = start(); round = 0; }
</script>
<div class="board">
  <p class="say">Three teammates share one task list. Each round, finished tasks are marked done, then idle teammates claim the next task that is not blocked.</p>
  <div class="row">
    <button type="button" onclick={tick} disabled={tasks.every((t) => t.state === 'done')}>Next round</button>
    <button type="button" onclick={reset}>Reset</button>
    <span class="say">Round {round}</span>
  </div>
  <ul class="tasks" aria-live="polite">
    {#each tasks as t}
      <li class="paper" class:on={t.state === 'working'}>
        <strong>{t.id}. {t.name}</strong>
        <span>{t.state === 'working' ? `in progress, ${t.by}` : t.state === 'done' ? `completed by ${t.by}` : blocked(t) ? `blocked by task ${t.needs.filter((n) => tasks[n - 1].state !== 'done').join(', ')}` : 'pending'}</span>
      </li>
    {/each}
  </ul>
</div>
<style>
  .tasks { list-style: none; margin: 0.6rem 0; padding: 0; display: grid; gap: 0.4rem; }
  .tasks li { padding: 0.45rem 0.7rem; display: flex; flex-wrap: wrap; gap: 0.2rem 0.8rem; justify-content: space-between; }
  .tasks li.on { border-left: 4px solid var(--focus); }
</style>
