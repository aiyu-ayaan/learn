<script lang="ts">
  let semi = $state(false);
  let at = $state(1);
  const last = $derived(semi ? 'x + 1;' : 'x + 1');
  const block = $derived(`{\n    let x = 3;\n    ${last}\n}`);
  const code = $derived(`let y = ${block};`);
  const parts = $derived([
    { text: '3', kind: 'Expression', value: '3', say: 'A number is the smallest expression. Its value is the number.' },
    { text: 'let x = 3;', kind: 'Statement', value: undefined, say: 'It makes a variable. It has no value of its own that you could store.' },
    semi
      ? { text: last, kind: 'Statement', value: undefined, say: 'The semicolon turns the expression into a statement. 4 is calculated and thrown away.' }
      : { text: last, kind: 'Expression', value: '4', say: 'It stands last in the block and has no semicolon. So its value becomes the value of the block.' },
    { text: block, kind: 'Expression', value: semi ? '()' : '4', say: semi ? 'A block that ends with a statement has the value (), the empty tuple.' : 'A block is an expression too. Its value is the value of its last line.' },
    { text: code, kind: 'Statement', value: undefined, say: `The whole thing makes the variable y, and stores ${semi ? '()' : '4'} in it.` },
  ]);
  const now = $derived(parts[at]);
  const from = $derived(code.indexOf(now.text));
  const short = (text: string) => text.replace(/\{[\s\S]*\}/, '{ … }');
</script>
<div class="board">
  <p>Choose a part of the code.</p>
  <div class="row">{#each parts as p, i}<button type="button" class="mono" aria-pressed={at === i} onclick={() => (at = i)}>{short(p.text)}</button>{/each}</div>
  <div class="two">
    <pre>{code.slice(0, from)}<mark>{now.text}</mark>{code.slice(from + now.text.length)}</pre>
    <div aria-live="polite">
      <p><b class="kind">{now.kind}</b></p>
      <p>{#if now.value}Value: <span class="paper">{now.value}</span>{:else}No value{/if}</p>
    </div>
  </div>
  <p class="say" aria-live="polite">{now.say}</p>
  <div class="row"><button type="button" aria-pressed={semi} onclick={() => { semi = !semi; at = 3; }}>Semicolon after x + 1</button></div>
</div>
<style>
  .two { display: grid; grid-template-columns: minmax(0, 3fr) minmax(0, 2fr); gap: 1.5rem; align-items: start; }
  pre { font-size: 1.1rem; min-height: 6.6em; }
  mark { background: var(--raised); color: inherit; border-radius: 2px; font-weight: 700; }
  .kind { font-size: 1.5rem; }
  .paper { padding: 0.2rem 0.8rem; }
  @media (max-width: 48rem) { .two { grid-template-columns: minmax(0, 1fr); } }
</style>
