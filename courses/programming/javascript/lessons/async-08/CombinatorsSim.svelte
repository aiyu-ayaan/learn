<script lang="ts">
  // Results from real runs with Node v26.9.0.
  type Method = 'all' | 'allSettled' | 'race' | 'any';

  const info: Record<Method, {
    code: string;
    inputs: string[];
    result: string;
    when: string;
    say: string;
  }> = {
    all: {
      code: "await Promise.all([ok('A', 20), ok('B', 10)])",
      inputs: ["ok('A', 20 ms)", "ok('B', 10 ms)"],
      result: "[ 'A', 'B' ]",
      when: 'Waits for all to fulfill, or rejects on the first failure.',
      say: 'Promise.all preserves input order [A, B], even though B finished first. One rejection fails the whole call.',
    },
    allSettled: {
      code: "await Promise.allSettled([ok('A', 10), fail('no', 5)])",
      inputs: ["ok('A', 10 ms)", "fail('no', 5 ms)"],
      result: "[ { status: 'fulfilled', value: 'A' }, { status: 'rejected', reason: Error: no } ]",
      when: 'Always waits for every promise and never rejects.',
      say: 'Use allSettled when you want the outcome of every task, whether each succeeded or failed.',
    },
    race: {
      code: "await Promise.race([ok('slow', 30), ok('fast', 10)])",
      inputs: ["ok('slow', 30 ms)", "ok('fast', 10 ms)"],
      result: "'fast'",
      when: 'Settles with the very first promise to fulfill OR reject.',
      say: 'Promise.race takes the first settlement of either kind—useful for timeouts, risky if a fast failure beats a slower success.',
    },
    any: {
      code: "await Promise.any([fail('bad', 5), ok('good', 20)])",
      inputs: ["fail('bad', 5 ms)", "ok('good', 20 ms)"],
      result: "'good'",
      when: 'Resolves with the first fulfillment; rejects with AggregateError only if all fail.',
      say: 'Promise.any ignores early rejections and waits for the first success.',
    },
  };

  let method = $state<Method>('all');
  const now = $derived(info[method]);
</script>

<div class="board">
  <div class="row" role="group" aria-label="Promise combinator">
    <button type="button" class="mono" aria-pressed={method === 'all'} onclick={() => (method = 'all')}>Promise.all</button>
    <button type="button" class="mono" aria-pressed={method === 'allSettled'} onclick={() => (method = 'allSettled')}>Promise.allSettled</button>
    <button type="button" class="mono" aria-pressed={method === 'race'} onclick={() => (method = 'race')}>Promise.race</button>
    <button type="button" class="mono" aria-pressed={method === 'any'} onclick={() => (method = 'any')}>Promise.any</button>
  </div>

  <pre>{now.code}</pre>

  <div class="grid">
    <div class="box">
      <p class="head">Inputs</p>
      {#each now.inputs as inp}<p class="paper item mono">{inp}</p>{/each}
    </div>
    <div class="box">
      <p class="head">Result</p>
      <pre class="res">{now.result}</pre>
      <p class="meta">{now.when}</p>
    </div>
  </div>

  <p class="say" aria-live="polite">{now.say}</p>
</div>

<style>
  .grid { display: grid; gap: 0.75rem; grid-template-columns: repeat(auto-fit, minmax(13rem, 1fr)); }
  .box { border: 1px solid var(--line); border-radius: var(--radius-s); padding: 0.75rem; display: grid; gap: 0.45rem; align-content: start; }
  .head, .meta { color: var(--soft); font-size: 0.85rem; }
  .item { padding: 0.35rem 0.55rem; border-radius: 4px; font-size: 0.9rem; }
  .res { white-space: pre-wrap; overflow-wrap: anywhere; font-size: 0.9rem; }
</style>
