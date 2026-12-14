<script lang="ts">
  import { format, spec, type Align } from './format.ts';
  const values = [{ name: 'n', value: 42, shown: '42' }, { name: 'pi', value: 3.14159, shown: '3.14159' }, { name: 'name', value: 'Ana', shown: '"Ana"' }];
  const sides: { align: Align; text: string }[] = [{ align: '', text: 'Not set' }, { align: '<', text: 'Left <' }, { align: '^', text: 'Centre ^' }, { align: '>', text: 'Right >' }];
  let at = $state(1);
  let align = $state<Align>('');
  let zero = $state(false);
  let width = $state(8);
  let precision = $state<number | undefined>(2);
  const options = $derived({ align, zero, width, precision });
  const result = $derived(format(values[at].value, options));
  const inside = $derived(spec(options));
</script>
<div class="board">
  <div class="line"><span>Value</span><div class="row">{#each values as v, i}<button type="button" class="mono" aria-pressed={at === i} onclick={() => (at = i)}>{v.name} = {v.shown}</button>{/each}</div></div>
  <div class="line"><span>Width</span><div class="row">{#each [0, 5, 8] as w}<button type="button" aria-pressed={width === w} onclick={() => (width = w)}>{w || 'Not set'}</button>{/each}</div></div>
  <div class="line"><span>Side</span><div class="row">{#each sides as s}<button type="button" aria-pressed={align === s.align} onclick={() => (align = s.align)}>{s.text}</button>{/each}</div></div>
  <div class="line"><span>Precision</span><div class="row">{#each [undefined, 0, 2] as p}<button type="button" aria-pressed={precision === p} onclick={() => (precision = p)}>{p === undefined ? 'Not set' : `.${p}`}</button>{/each}</div></div>
  <div class="line"><span>Fill</span><div class="row"><button type="button" aria-pressed={zero} onclick={() => (zero = !zero)}>Zeros</button></div></div>
  <div class="result" aria-live="polite">
    <p class="mono">format!("{'{'}{values[at].name}{inside && `:${inside}`}{'}'}")</p>
    <p class="cells paper" aria-label={`Result: ${result || 'empty text'}`}>{#each result as c}<span>{c === ' ' ? '␣' : c}</span>{/each}</p>
    <p class="say">{result.length} {result.length === 1 ? 'character' : 'characters'}. The sign ␣ is a space.</p>
  </div>
</div>
<style>
  .line { display: grid; grid-template-columns: 6rem minmax(0, 1fr); align-items: center; gap: 0.5rem; }
  .line > span { color: var(--soft); }
  .result { border-top: 1px solid var(--line); padding-top: 1.25rem; display: grid; gap: 1rem; }
  .result > .mono { font-size: 1.15rem; overflow-wrap: anywhere; }
  .cells { display: flex; width: fit-content; min-height: 2.6rem; }
  .cells span { width: 2.1rem; line-height: 2.6rem; text-align: center; } .cells span + span { border-left: 1px solid var(--paper-rule); }
  .say { min-height: 1.6em !important; }
  @media (max-width: 30rem) { .line { grid-template-columns: minmax(0, 1fr); } }
</style>
