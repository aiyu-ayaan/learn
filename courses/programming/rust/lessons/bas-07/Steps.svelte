<script lang="ts">
  import { examples } from './steps.ts';
  let at = $state(0);
  let done = $state(0);
  const steps = $derived(examples[at].steps);
  const cut = (text: string, part?: string) => {
    const i = part ? text.indexOf(part) : -1;
    return i < 0 ? [text, '', ''] : [text.slice(0, i), part!, text.slice(i + part!.length)];
  };
</script>
<div class="board">
  <div class="row">{#each examples as e, i}<button type="button" class="mono" aria-pressed={at === i} onclick={() => { at = i; done = 0; }}>{e.steps[0].text}</button>{/each}</div>
  <ol aria-live="polite">
    {#each steps.slice(0, done + 1) as s, i}
      {@const [before, part, after] = cut(s.text, s.do)}
      <li class="mono" class:end={!s.do}>{before}{#if part}<mark class:now={i === done}>{part}</mark>{/if}{after}</li>
    {/each}
  </ol>
  <p class="say" aria-live="polite">{steps[done].why}</p>
  <div class="row">
    <button type="button" disabled={done === 0} onclick={() => (done -= 1)}>Back</button>
    <button type="button" disabled={done === steps.length - 1} onclick={() => (done += 1)}>Work out the marked part</button>
  </div>
</div>
<style>
  ol { list-style: none; margin: 0; padding: 0; min-height: 12.5rem; }
  li { margin: 0 !important; font-size: clamp(1.1rem, 4vw, 1.4rem); line-height: 1.8; }
  mark { background: none; color: inherit; border-bottom: 3px solid var(--line); }
  .now { border-bottom-color: var(--good); font-weight: 700; }
  .end { font-weight: 700; }
  button:disabled { color: var(--off); cursor: default; }
</style>
