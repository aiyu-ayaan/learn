<script lang="ts">
  const forms = [
    {
      name: 'Static',
      ref: 'Integer::parseInt',
      lambda: 's -> Integer.parseInt(s)',
      receiver: 'Class Integer',
      call: 'f1.apply("42")',
      out: '42',
      say: 'Calls a static method on the class. Every argument goes straight to the method.',
    },
    {
      name: 'Bound instance',
      ref: 'prefix::concat',
      lambda: 's -> prefix.concat(s)',
      receiver: 'Existing object prefix ("hi ")',
      call: 'f2.apply("ada")',
      out: 'hi ada',
      say: 'The receiver object is already fixed before the ::. Each call uses that same object.',
    },
    {
      name: 'Unbound instance',
      ref: 'String::length',
      lambda: 's -> s.length()',
      receiver: 'First argument s',
      call: 'f3.apply("java")',
      out: '4',
      say: 'The first argument passed to the functional method becomes the receiver before the dot.',
    },
    {
      name: 'Constructor',
      ref: 'StringBuilder::new',
      lambda: '() -> new StringBuilder()',
      receiver: 'new StringBuilder()',
      call: 'f4.get().append("ok")',
      out: 'ok',
      say: 'Creates a new object when called. Which constructor runs depends on the target interface.',
    },
  ] as const;
  let at = $state(0);
  const now = $derived(forms[at]);
</script>
<div class="board">
  <div class="row" role="group" aria-label="Method reference form">
    {#each forms as f, i}
      <button type="button" aria-pressed={at === i} onclick={() => (at = i)}>{f.name}</button>
    {/each}
  </div>
  <div class="diagram" aria-live="polite">
    <div class="box paper">
      <span class="label">Method reference</span>
      <code class="mono">{now.ref}</code>
    </div>
    <span class="arrow" aria-hidden="true">=</span>
    <div class="box paper">
      <span class="label">Lambda</span>
      <code class="mono">{now.lambda}</code>
    </div>
  </div>
  <div class="meta" aria-live="polite">
    <div><span class="soft">Receiver:</span> <code class="mono">{now.receiver}</code></div>
    <div><span class="soft">Call:</span> <code class="mono">{now.call}</code> &rarr; <b class="mono">{now.out}</b></div>
  </div>
  <p class="say" aria-live="polite">{now.say}</p>
</div>
<style>
  .diagram { display: flex; flex-wrap: wrap; align-items: center; gap: 0.75rem; margin: 0.5rem 0; }
  .box { padding: 0.6rem 0.9rem; display: flex; flex-direction: column; gap: 0.25rem; }
  .label { font-size: 0.75rem; color: var(--soft); }
  .arrow { font-weight: 700; font-size: 1.2rem; color: var(--soft); }
  .meta { display: flex; flex-direction: column; gap: 0.35rem; margin-bottom: 0.5rem; }
  .soft { color: var(--soft); }
</style>
