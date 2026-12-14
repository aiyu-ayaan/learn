<script lang="ts">
  import Icon from './Icon.svelte';
  interface Option { text: string; right?: boolean; why: string }
  interface Props { ask: string; options: Option[]; /** Options are the lines of a program. */ code?: boolean; /** A right answer completes the lesson. */ final?: boolean }
  let { ask, options, code = false, final = false }: Props = $props();
  let picked = $state<number>();
  function pick(i: number) {
    picked = i;
    if (final && options[i].right) document.dispatchEvent(new Event('lesson-passed'));
  }
</script>

<fieldset>
  <legend>{ask}</legend>
  <div class:code>
    {#each options as option, i}
      {@const answered = picked === i}
      <button type="button" aria-pressed={answered} class:right={answered && option.right} onclick={() => pick(i)}>
        <span class="mark">{#if answered && option.right}<Icon name="check" size={18} />{:else if code}{i + 1}{:else}{String.fromCharCode(65 + i)}{/if}</span>
        {#if code}<code>{option.text}</code>{:else}<span>{option.text}</span>{/if}
      </button>
    {/each}
  </div>
  <p aria-live="polite">{#if picked !== undefined}<b>{options[picked].right ? 'Yes.' : 'Not quite.'}</b> {options[picked].why}{#if final && options[picked].right}&nbsp;This lesson is now complete.{/if}{/if}</p>
</fieldset>

<style>
  fieldset { border: 0; padding: 0; margin: 0; max-width: 46rem; min-width: 0; }
  legend { padding: 0; font-weight: 650; font-size: 1.15rem; margin-bottom: 0.9rem; }
  div { display: grid; gap: 0.6rem; }
  button { display: flex; align-items: center; gap: 0.9rem; text-align: left; white-space: pre-wrap; min-height: 3.25rem; padding: 0.6rem 1rem; background: var(--panel); border: 1.5px solid transparent; border-radius: var(--radius-s); cursor: pointer; }
  button:hover { border-color: var(--soft); }
  .mark { flex: none; width: 1.75rem; height: 1.75rem; display: grid; place-items: center; border: 1.5px solid var(--line); border-radius: 50%; font-size: 0.9rem; color: var(--soft); }
  button[aria-pressed='true'] { border-color: var(--ink); }
  button[aria-pressed='true'] .mark { background: var(--ink); border-color: var(--ink); color: var(--page); }
  button.right { border-color: var(--good); }
  button.right .mark { background: var(--good); border-color: var(--good); }
  .code { gap: 0; background: var(--code-bg); border-radius: var(--radius); padding: 0.6rem 0; overflow-x: auto; }
  .code button { background: none; border-radius: 0; border-width: 0 0 0 4px; min-height: 2.5rem; padding: 0.2rem 1rem; white-space: pre; }
  .code button:hover, .code button[aria-pressed='true'] { background: var(--raised); }
  p:not(:empty) { margin-top: 1rem; }
</style>
