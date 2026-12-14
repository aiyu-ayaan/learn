<script module lang="ts">
  export interface Case {
    name: string;
    code: string;
    /** Parts of the code to underline. */
    mark?: string[];
    title?: string;
    /** What the computer answers: output, files or an error. */
    result?: string;
    say: string;
  }
</script>
<script lang="ts">
  // A drawing with buttons: choose a case, and see its code and what comes out. Shared by many lessons.
  let { cases, label, result = 'Result' }: { cases: Case[]; label?: string; result?: string } = $props();
  let at = $state(0);
  const now = $derived(cases[at]);
  const lines = (text = '') => text.split('\n').length;
  const tall = $derived(Math.max(...cases.map((c) => lines(c.code))));
  const tallResult = $derived(Math.max(...cases.map((c) => (c.result ? lines(c.result) : 0))));
  /** Cuts the code at the marked parts. Odd pieces are marked. */
  const pieces = $derived.by(() => {
    if (!now.mark?.length) return [now.code];
    const escaped = now.mark.map((m) => m.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    return now.code.split(new RegExp(`(${escaped.join('|')})`));
  });
</script>
<div class="board">
  {#if label}<p>{label}</p>{/if}
  <div class="row">{#each cases as c, i}<button type="button" class="mono" aria-pressed={at === i} onclick={() => (at = i)}>{c.name}</button>{/each}</div>
  {#if cases.some((c) => c.title)}<p class="title" aria-live="polite">{now.title}</p>{/if}
  <pre style:min-height="{tall * 1.55}em">{#each pieces as piece, i}{#if i % 2}<mark>{piece}</mark>{:else}{piece}{/if}{/each}</pre>
  {#if tallResult}
    <div class="result"><p>{result}</p>
      <pre style:min-height="{tallResult * 1.55}em">{now.result ?? ''}</pre></div>
  {/if}
  <p class="say" aria-live="polite">{now.say}</p>
</div>
<style>
  .title { font-size: 1.4rem; font-weight: 700; }
  pre { line-height: 1.55; white-space: pre-wrap; overflow-wrap: anywhere; }
  mark { background: none; color: inherit; font-weight: 700; border-bottom: 3px solid var(--good); }
  .result { border-top: 1px solid var(--line); padding-top: 1rem; }
  .result p { color: var(--soft); margin-bottom: 0.4rem; }
</style>
