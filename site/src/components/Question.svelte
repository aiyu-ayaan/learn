<script lang="ts">
  interface Option { text: string; right?: boolean; why: string }
  interface Props { question: string; options: Option[]; code?: boolean }
  let { question, options, code = false }: Props = $props();
  let picked = $state<number>();
</script>

<fieldset>
  <legend>{question}</legend>
  <div class:code>
    {#each options as option, i}
      <button type="button" aria-pressed={picked === i} onclick={() => (picked = i)}>
        {#if code}<span class="number">{i + 1}</span><code>{option.text}</code>{:else}{option.text}{/if}
      </button>
    {/each}
  </div>
  <p aria-live="polite">{#if picked !== undefined}<b>{options[picked].right ? 'Yes.' : 'Not quite.'}</b> {options[picked].why}{/if}</p>
</fieldset>

<style>
  fieldset { border: 0; padding: 0; margin: 0; max-width: 42rem; min-width: 0; }
  legend { padding: 0; font-weight: 650; margin-bottom: 0.75rem; }
  div { display: grid; gap: 0.5rem; }
  button { font: inherit; color: inherit; text-align: left; min-height: 2.75rem; padding: 0.5rem 1rem; background: var(--raised); border: 2px solid transparent; cursor: pointer; }
  button:hover { border-color: var(--ink-soft); }
  button[aria-pressed='true'] { border-color: var(--ink); box-shadow: inset 6px 0 0 var(--ink); }
  .code { gap: 0; background: var(--page); border: 1px solid var(--rule); overflow-x: auto; }
  .code button { border: 0; background: none; padding: 0.3rem 1rem 0.3rem 0.75rem; white-space: pre; }
  .code button:hover, .code button[aria-pressed='true'] { background: var(--raised); }
  .number { display: inline-block; width: 2rem; color: var(--ink-soft); font: 0.9rem var(--code); }
  p:not(:empty) { margin-top: 0.75rem; }
</style>
