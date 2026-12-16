<script lang="ts">
  type View = 'error-first' | 'pyramid' | 'flat';

  const views: Record<View, { title: string; code: string; notes: string[]; say: string }> = {
    'error-first': {
      title: 'Error-first callback: (err, data)',
      code: `parseUser('{"name":"Ada"}', (err, user) => {\n  if (err) return console.log(err.message);\n  console.log(user.name);\n});`,
      notes: [
        '1st argument: null when ok, or an Error',
        '2nd argument: the result when ok',
        'Check if (err) first and return early',
      ],
      say: 'Node and many callback APIs pass the error first so you cannot forget to check it.',
    },
    pyramid: {
      title: 'Nested callbacks grow rightward',
      code: `readUser(id, (err, user) => {\n  if (err) return handle(err);\n  readOrders(user.id, (err, orders) => {\n    if (err) return handle(err);\n    render(orders);\n  });\n});`,
      notes: [
        'Each step depends on the previous result',
        'Error handling repeats at every level',
        'Hard to read when steps grow past 3 or 4',
      ],
      say: 'Nesting callbacks inside callbacks creates a sideways pyramid and repeats error checks.',
    },
    flat: {
      title: 'Named functions flatten the nesting',
      code: `readUser(id, onUser);\n\nfunction onUser(err, user) {\n  if (err) return handle(err);\n  readOrders(user.id, onOrders);\n}\n\nfunction onOrders(err, orders) {\n  if (err) return handle(err);\n  render(orders);\n}`,
      notes: [
        'Same execution order as the nested version',
        'Each callback has a clear name',
        'Promises and async/await later solve this even more cleanly',
      ],
      say: 'Extracting each callback into a named function keeps the indentation flat.',
    },
  };

  let view = $state<View>('error-first');
  const now = $derived(views[view]);
</script>

<div class="board">
  <div class="row" role="group" aria-label="Callback pattern">
    <button type="button" aria-pressed={view === 'error-first'} onclick={() => (view = 'error-first')}>Error-first</button>
    <button type="button" aria-pressed={view === 'pyramid'} onclick={() => (view = 'pyramid')}>Nesting</button>
    <button type="button" aria-pressed={view === 'flat'} onclick={() => (view = 'flat')}>Named functions</button>
  </div>

  <p class="title" aria-live="polite">{now.title}</p>
  <pre>{now.code}</pre>
  <ul class="notes">
    {#each now.notes as note}<li>{note}</li>{/each}
  </ul>
  <p class="say" aria-live="polite">{now.say}</p>
</div>

<style>
  .title { font-size: 1.15rem; font-weight: 700; }
  pre { line-height: 1.55; white-space: pre-wrap; overflow-wrap: anywhere; }
  .notes { margin: 0; padding-left: 1.25rem; color: var(--soft); display: grid; gap: 0.25rem; }
</style>
