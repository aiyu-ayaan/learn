<script lang="ts">
  import { fade } from 'svelte/transition';
  import { prefersReducedMotion } from 'svelte/motion';
  import { layout, type Card } from '../lib/layout';
  import { describe, type Trace } from '../lib/trace';

  interface Props { traces: Trace[]; start?: number; name: string }
  let { traces, start = 0, name }: Props = $props();

  let variant = $state(0);
  // svelte-ignore state_referenced_locally
  let index = $state(start);
  let playing = $state(false);
  let hot = $state('');

  const trace = $derived(traces[variant]);
  const step = $derived(trace.steps[index]);
  const last = $derived(trace.steps.length - 1);
  const view = $derived(layout(step));
  // The tallest step sets the height, so the page never jumps.
  const rows = $derived(Math.max(...traces.flatMap((t) => t.steps.map((s) => layout(s).rows))));
  const names = $derived(new Set(trace.steps.flatMap((s) => s.frames.flatMap((f) => f.locals.map((l) => l.name)))));
  const lines = $derived(trace.source.split('\n').map((l) => l.split(/(\b\w+\b)/)));
  const KEYWORDS = new Set(['fn', 'let', 'mut']);

  function go(to: number) { index = Math.min(Math.max(to, 0), last); }
  function user(to: number) { playing = false; go(to); }
  function toggle() {
    if (index === last) index = 0;
    playing = !playing;
  }

  $effect(() => {
    if (!playing) return;
    if (index === last) { playing = false; return; }
    const timer = setTimeout(() => go(index + 1), 2600);
    return () => clearTimeout(timer);
  });

  function onkeydown(event: KeyboardEvent) {
    const moves: Record<string, number> = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: last };
    if (event.key in moves) user(moves[event.key]);
    else if (event.key === ' ') toggle();
    else return;
    event.preventDefault();
  }

  const ms = (value: number) => (prefersReducedMotion.current ? 0 : value);

  /** New cards slide out of the card their bytes were copied from. */
  function arrive(_: Element, card: Card) {
    const { dx, dy } = card.from ?? { dx: 0, dy: -0.6 };
    return {
      duration: ms(card.from ? 620 : 260),
      easing: (t: number) => 1 - (1 - t) ** 3,
      css: (t: number, u: number) =>
        `translate: calc(var(--cell) * ${dx * u}) calc(var(--cell) * ${dy * u}); opacity: ${card.from ? 1 : t}`,
    };
  }
  const at = (b: { x: number; y: number; w?: number; h?: number }) =>
    `--x:${b.x};--y:${b.y}${b.w === undefined ? '' : `;--w:${b.w};--h:${b.h}`}`;
</script>

{#snippet cells(card: Card)}
  {#each card.cells as cell}
    <span class="cell" class:byte={cell.w === 1} style={`--x:${cell.x};--y:${cell.y};--w:${cell.w};--h:1`}>
      {#if cell.name}<span>{cell.name}</span>{/if}
      <span>{cell.pointer ? '●' : cell.text}</span>
    </span>
  {/each}
{/snippet}

<section class="player" aria-label={name}>
  <div class="work">
    <!-- A keyboard target for arrow keys; the buttons below do the same for a pointer. -->
    <!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
    <div class="views" role="group" tabindex="0" {onkeydown} aria-label="Code and memory. Use the left and right arrow keys to step.">
      <div class="code">
        <ol>
          {#each lines as words, i}
            <li class:now={step.line === i + 1} aria-current={step.line === i + 1 ? 'step' : undefined}>
              <code>{#each words as word}{#if names.has(word)}<!-- svelte-ignore a11y_no_static_element_interactions --><span
                class="name" class:hot={hot === word} onpointerenter={() => (hot = word)} onpointerleave={() => (hot = '')}>{word}</span>{:else if KEYWORDS.has(word)}<b>{word}</b>{:else}{word}{/if}{/each}</code>
            </li>
          {/each}
        </ol>
        <p class="output mono"><span>Output</span> {step.output ?? ''}</p>
      </div>

      <div class="mat" style={`--rows:${rows}`} aria-hidden="true">
        <div class="grid">
          <span class="place" style="--x:0.5;--y:0.5">Stack</span>
          <span class="place" style="--x:12;--y:0.5">Heap</span>

          {#each view.frames as frame (frame.id)}
            <div class="box sheet" style={at(frame)}><span class="mono">{frame.name}</span></div>
          {/each}

          {#each view.locals as card (`${variant}${card.id}`)}
            <div class="label mono" style={at({ x: card.x, y: card.y - 1 })} out:fade={{ duration: ms(120) }}>
              <b>{card.local.name}</b> {card.local.type}
            </div>
            {#if card.local.state !== 'live'}
              <div class="box ghost" style={at(card)} in:fade={{ duration: ms(300) }}>{card.local.state}</div>
            {:else}
              <!-- svelte-ignore a11y_no_static_element_interactions -->
              <div class="box card" class:hot={hot === card.local.name} style={at(card)} in:arrive={card} out:fade={{ duration: ms(260) }}
                onpointerenter={() => (hot = card.local.name)} onpointerleave={() => (hot = '')}>{@render cells(card)}</div>
            {/if}
          {/each}

          {#each view.heap as card (`${variant}${card.id}`)}
            {#if card.alloc.state === 'freed'}
              <div class="box cut" style={at(card)} in:fade={{ duration: ms(300) }}><span>freed</span></div>
            {:else}
              <div class="box card" style={at(card)} in:arrive={card} out:fade={{ duration: ms(260) }}>{@render cells(card)}</div>
            {/if}
          {/each}

          {#each view.covers as cover (cover.id)}
            <div class="box cover {cover.via}" style={at(cover)} in:fade={{ duration: ms(300) }}>
              <span>{cover.via === 'mut' ? 'changed' : 'read'} by {cover.by}</span>
            </div>
          {/each}

          {#each view.tabs as tab (`${variant}${tab.id}`)}
            <div class="tab" style={at(tab)} in:fade={{ duration: ms(200) }} out:fade={{ duration: ms(200) }}>owner</div>
          {/each}

          <svg viewBox="0 0 20 {rows}">
            <defs>
              {#each ['owner', 'shared', 'mut'] as via}
                <marker id="{name.replace(/\W/g, '')}-{via}" class={via} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 8 4 0 8Z" /></marker>
              {/each}
            </defs>
            {#each view.arrows as arrow (`${variant}${arrow.id}`)}
              <path class="arrow {arrow.via}" d={arrow.path} marker-end="url(#{name.replace(/\W/g, '')}-{arrow.via})" in:fade={{ duration: ms(300), delay: ms(250) }} out:fade={{ duration: ms(120) }} />
            {/each}
          </svg>
        </div>
      </div>
    </div>

    <div class="controls">
      <p class="note" aria-live="polite">{step.note}</p>
      <div class="bar">
        <button type="button" onclick={() => user(index - 1)} disabled={index === 0}>Back</button>
        <button type="button" class="next" onclick={() => user(index + 1)} disabled={index === last}>Next</button>
        <button type="button" onclick={toggle}>{playing ? 'Pause' : index === last ? 'Replay' : 'Play'}</button>
        <input type="range" min="0" max={last} value={index} oninput={(e) => user(+e.currentTarget.value)}
          aria-label="Step" aria-valuetext={`Step ${index + 1} of ${last + 1}`} />
        <span class="count">Step {index + 1} of {last + 1}</span>
      </div>
    </div>
    {#if traces.length > 1}
      <fieldset>
        <legend>Change line 3</legend>
        {#each traces as option, i}
          <label><input type="radio" bind:group={variant} value={i} onchange={() => user(2)} /> <code>{option.label}</code></label>
        {/each}
      </fieldset>
    {/if}
  </div>

  <div class="under">
    <p>One square is one byte. {trace.origin === 'authored' ? 'This is an illustration: the compiler may store the three parts of a String in another order.' : 'Recorded from a real run.'}</p>
    <details>
      <summary>Read every step as a table</summary>
      <div class="scroll">
        <table>
          <thead><tr><th>Line</th><th>What happens</th><th>Stack</th><th>Heap</th></tr></thead>
          <tbody>
            {#each trace.steps as s}
              {@const d = describe(s)}
              <tr><td>{s.line}</td><td>{s.note}</td><td>{d.stack}</td><td>{d.heap}</td></tr>
            {/each}
          </tbody>
        </table>
      </div>
    </details>
  </div>
</section>

<style>
  .player { container-type: inline-size; }
  .work { background: var(--panel); border: 1px solid var(--rule); }
  .views { display: grid; grid-template-columns: minmax(0, 1fr); }

  .code { padding: 1rem 0; display: flex; flex-direction: column; justify-content: space-between; gap: 1rem; }
  ol { list-style: none; margin: 0; padding: 0; counter-reset: line; overflow-x: auto; }
  li { counter-increment: line; display: flex; padding: 0.15rem 1rem 0.15rem 0; white-space: pre; border-left: 6px solid transparent; min-width: max-content; }
  li::before { content: counter(line); width: 2.4rem; padding-right: 0.9rem; text-align: right; color: var(--ink-soft); font: 0.9rem/1.8 var(--code); }
  li.now { background: var(--raised); border-color: var(--ink); }
  li code { font-size: 1rem; }
  .name { border-radius: 2px; }
  .hot { outline: 2px solid var(--link); outline-offset: 1px; }
  .output { padding: 0 1rem 0 2.8rem; font-size: 1rem; min-height: 1.6em; }
  .output span { font-family: var(--text); color: var(--ink-soft); margin-right: 0.75rem; }

  /* 20 squares across, whatever the width. */
  .mat { --cell: calc(100cqw / 20.4); background-color: var(--mat); overflow: hidden;
    background-image: linear-gradient(var(--mat-line) 1px, transparent 1px), linear-gradient(90deg, var(--mat-line) 1px, transparent 1px);
    background-size: var(--cell) var(--cell); }
  .grid { position: relative; width: calc(var(--cell) * 20); height: calc(var(--cell) * var(--rows) + var(--cell)); font-size: clamp(0.75rem, calc(var(--cell) * 0.56), 1.125rem); line-height: 1; }
  .grid > :not(svg) { position: absolute; left: 0; top: 0; translate: 0 0; transform: translate(calc(var(--cell) * var(--x)), calc(var(--cell) * var(--y))); transition: transform 0.6s cubic-bezier(0.3, 0, 0.1, 1); }
  .box { width: calc(var(--cell) * var(--w)); height: calc(var(--cell) * var(--h)); }
  .place { color: #fff; font-weight: 650; font-size: 1.15em; }
  .sheet { background: var(--sheet); color: var(--ink); transition-property: transform, height; }
  .sheet > span { display: block; padding: 0.4em 0.5em; color: var(--ink-soft); }
  .label { color: var(--ink-soft); white-space: pre; height: var(--cell); display: flex; align-items: center; }
  .label b { color: var(--ink); }
  .card { background: var(--paper); color: var(--paper-ink); box-shadow: 0 0 0 1.5px var(--paper-ink); }
  .cell { position: absolute; left: calc(var(--cell) * var(--x)); top: calc(var(--cell) * var(--y)); width: calc(var(--cell) * var(--w)); height: var(--cell);
    display: flex; align-items: center; justify-content: space-between; padding: 0 0.5em; font-family: var(--code); border-top: 1px solid var(--paper-rule);
    /* One tick per byte along the lower edge. */
    background: repeating-linear-gradient(90deg, transparent 0 calc(var(--cell) - 1px), var(--paper-rule) calc(var(--cell) - 1px) var(--cell)) bottom / 100% 4px no-repeat; }
  .cell.byte { justify-content: center; padding: 0; font-weight: 700; font-size: 1.15em; border-right: 1px solid var(--paper-rule); }
  .ghost { border: 1.5px dashed var(--ink-soft); color: var(--ink-soft); display: grid; place-items: center; }
  .cut { border: 1.5px dashed #a8c4be; color: #fff; }
  .cut span { position: absolute; top: calc(100% + 0.5em); left: 0; }
  .tab { width: calc(var(--cell) * 3); height: calc(var(--cell) * 0.86); margin-top: calc(var(--cell) * 0.14); background: var(--owner); color: var(--paper-ink); border: 1.5px solid var(--paper-ink); border-bottom: 0; display: grid; place-items: center; font-weight: 650; }
  .cover { pointer-events: none; display: flex; align-items: flex-end; justify-content: flex-end; }
  .cover span { color: #fff; padding: 0.3em 0.45em; }
  .cover.shared { background: rgb(40 96 184 / 0.16); border: 2.5px dotted var(--shared); }
  .cover.shared span { background: var(--shared); }
  .cover.mut { border: 3px solid var(--mut); }
  .cover.mut span { background: var(--mut); }
  svg { position: absolute; inset: 0; width: 100%; height: calc(var(--cell) * var(--rows)); overflow: visible; pointer-events: none; }
  .arrow { fill: none; stroke-width: 2.5px; vector-effect: non-scaling-stroke; }
  .arrow.owner { stroke: var(--owner); }
  .arrow.shared { stroke: var(--shared-on-mat); stroke-dasharray: 2 5; stroke-linecap: round; }
  .arrow.mut { stroke: var(--mut-on-mat); stroke-width: 4px; }
  marker.owner { fill: var(--owner); } marker.shared { fill: var(--shared-on-mat); } marker.mut { fill: var(--mut-on-mat); }
  marker { overflow: visible; }

  .controls { border-top: 1px solid var(--rule); padding: 1rem; background: var(--panel); display: grid; gap: 0.9rem; }
  .note { min-height: 3.2em; max-width: 62ch; }
  .bar { display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem; }
  button { min-height: 2.75rem; padding: 0 1.1rem; background: transparent; border: 2px solid var(--ink-soft); cursor: pointer; font-weight: 600; }
  button:hover:not(:disabled) { background: var(--raised); }
  button:disabled { color: #7f9193; border-color: var(--rule); cursor: default; }
  .next:not(:disabled) { background: var(--ink); border-color: var(--ink); color: var(--page); }
  .next:hover:not(:disabled) { background: #fff; }
  input[type='range'] { flex: 1 1 7rem; min-width: 6rem; max-width: 16rem; height: 2.75rem; margin: 0 0.5rem; accent-color: var(--ink); }
  .count { font-variant-numeric: tabular-nums; }
  fieldset { border: 0; margin: 0; padding: 0 1rem 0.9rem; display: flex; flex-wrap: wrap; gap: 0.25rem 1.5rem; align-items: center; }
  legend { float: left; padding: 0; margin-right: 1.5rem; font-weight: 650; }
  label { display: inline-flex; align-items: center; gap: 0.5rem; min-height: 2.25rem; cursor: pointer; }
  input[type='radio'] { width: 1.15rem; height: 1.15rem; margin: 0; accent-color: var(--ink); }

  .under { font-size: 1rem; color: var(--ink-soft); margin-top: 0.75rem; display: grid; gap: 0.25rem; }
  summary { cursor: pointer; padding-block: 0.4rem; width: fit-content; }
  .scroll { overflow-x: auto; }
  table { border-collapse: collapse; color: var(--ink); min-width: 44rem; }
  th, td { text-align: left; vertical-align: top; padding: 0.5rem 1rem 0.5rem 0; border-bottom: 1px solid var(--rule); }

  @container (min-width: 56rem) {
    .views { grid-template-columns: minmax(0, 1fr) auto; }
    .mat { --cell: min(2.1rem, 57cqw / 20.4); }
    .note { min-height: 1.6em; }
  }
  @container (max-width: 40rem) {
    .controls { position: sticky; bottom: 0; z-index: 2; padding: 0.75rem; gap: 0.6rem; }
    .note { font-size: 1rem; line-height: 1.45; min-height: 4.35em; }
    .bar button { flex: 1; padding: 0 0.5rem; }
    .bar input { display: none; }
    fieldset { display: grid; gap: 0; }
    legend { float: none; }
    fieldset { padding: 0 0.75rem 0.75rem; }
    li { padding-right: 0.5rem; }
    li::before { width: 1.6rem; padding-right: 0.6rem; }
    li code { font-size: 0.85rem; }
    .output { padding-left: 1.9rem; }
  }
  @media (prefers-reduced-motion: reduce) { .grid > * { transition: none !important; } }
</style>
