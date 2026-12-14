<script lang="ts">
  const places = [
    { name: 'let', parts: ['let ', '(a, b)', ' = (1, 2);'], always: true, say: 'A plain name such as x is a pattern too. It is the simplest one, and it always fits.' },
    { name: 'Parameter', parts: ['fn sum(', '(a, b)', ': (i32, i32)) -> i32'], always: true, say: 'A parameter takes its argument apart. The caller passes one tuple.' },
    { name: 'for', parts: ['for ', '(i, c)', ' in letters.iter().enumerate()'], always: true, say: 'enumerate gives pairs: a position and an item.' },
    { name: 'Closure', parts: ['let add = |', '(a, b)', ': (i32, i32)| a + b;'], always: true, say: 'A closure is a small function without a name. Its parameters follow the same rule.' },
    { name: 'match', parts: ['match seat { ', 'Some(n)', ' => n, None => 0 }'], always: false, say: 'One arm may fail, because the next one is tried. All arms together must cover everything.' },
    { name: 'if let', parts: ['if let ', 'Some(n)', ' = seat { … }'], always: false, say: 'If the pattern does not fit, the block is skipped.' },
    { name: 'while let', parts: ['while let ', 'Some(n)', ' = list.pop() { … }'], always: false, say: 'If the pattern does not fit, the loop ends.' },
    { name: 'let else', parts: ['let ', 'Some(n)', ' = seat else { return };'], always: false, say: 'If the pattern does not fit, the else block leaves.' },
  ];
  let at = $state(0);
  const now = $derived(places[at]);
</script>
<div class="board">
  {#each [true, false] as always}
    <div class="group"><span>{always ? 'Must always fit' : 'May fail'}</span><div class="row">{#each places as p, i}{#if p.always === always}<button type="button" class="mono" aria-pressed={at === i} onclick={() => (at = i)}>{p.name}</button>{/if}{/each}</div></div>
  {/each}
  <pre>{now.parts[0]}<mark>{now.parts[1]}</mark>{now.parts[2]}</pre>
  <p aria-live="polite"><b>{now.always ? 'Irrefutable: there is no other way to go on' : 'Refutable: there is a plan for the other case'}</b></p>
  <p class="say" aria-live="polite">{now.say}</p>
</div>
<style>
  .group { display: grid; grid-template-columns: 9rem minmax(0, 1fr); gap: 0.5rem; align-items: center; }
  .group > span { color: var(--soft); }
  pre { font-size: 1.1rem; min-height: 3.4em; white-space: pre-wrap; overflow-wrap: anywhere; }
  mark { background: none; color: inherit; font-weight: 700; border-bottom: 3px solid var(--good); }
  b { font-size: 1.2rem; }
  @media (max-width: 48rem) { .group { grid-template-columns: minmax(0, 1fr); } }
</style>
