<script lang="ts">
  // Types checked with std::any::type_name_of_val, rustc 1.100.1.
  const cases = [
    { name: 'No clue', code: ['let n = 5;'], clue: 0, part: '5', type: 'i32', say: 'A whole number without any other clue becomes an i32. A number with a point becomes an f64.' },
    { name: 'Annotation', code: ['let n: u64 = 5;'], clue: 0, part: ': u64', type: 'u64', say: 'You wrote the type after the name. This always decides.' },
    { name: 'Suffix', code: ['let n = 5_i16;'], clue: 0, part: '_i16', type: 'i16', say: 'The type can stand at the end of the number.' },
    { name: 'Later use', code: ['let n = 5;', 'wants_u8(n);'], clue: 1, part: 'wants_u8(n)', type: 'u8', say: 'The function takes a u8, so n must have been a u8 from the start. The compiler reads on before it decides.' },
    { name: 'Turbofish', code: ['let n = "5".parse::<u32>().unwrap();'], clue: 0, part: '::<u32>', type: 'u32', say: 'parse can make many types. The sign ::<> tells it which one.' },
  ];
  let at = $state(0);
  const now = $derived(cases[at]);
</script>
<div class="board">
  <div class="row">{#each cases as c, i}<button type="button" aria-pressed={at === i} onclick={() => (at = i)}>{c.name}</button>{/each}</div>
  <div class="two" aria-live="polite">
    <pre>{#each now.code as line, i}{#if i === now.clue}{@const [before, after] = line.split(now.part)}{before}<mark>{now.part}</mark>{after}{:else}{line}{/if}{'\n'}{/each}</pre>
    <p>Type of <code>n</code><b class="mono">{now.type}</b></p>
  </div>
  <p class="say" aria-live="polite">{now.say}</p>
</div>
<style>
  .two { display: grid; grid-template-columns: minmax(0, 3fr) minmax(0, 1fr); gap: 1.5rem; align-items: start; }
  pre { min-height: 3.4em; font-size: 1.1rem; white-space: pre-wrap; overflow-wrap: anywhere; }
  mark { background: none; color: inherit; font-weight: 700; border-bottom: 3px solid var(--good); }
  b { display: block; font-size: 1.8rem; line-height: 1.3; }
  @media (max-width: 48rem) { .two { grid-template-columns: minmax(0, 1fr); } }
</style>
