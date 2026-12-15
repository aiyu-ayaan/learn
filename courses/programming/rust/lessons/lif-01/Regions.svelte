<script lang="ts">
  // Three programs and the lines where a borrow is alive. Each was run with rustc 1.100.1; the results are copied.
  const programs = [
    {
      name: 'Use, then push',
      code: ['fn main() {', '    let mut list = vec![1, 2, 3];', '    let first = &list[0];', '    println!("{first}");', '    list.push(4);', '    println!("{list:?}");', '}'],
      borrow: [3, 4], owner: [2, 7], clash: 0, label: 'first',
      result: '1\n[1, 2, 3, 4]',
      say: 'The borrow first lives from line 3 to its last use on line 4. push on line 5 comes after it, so there is no conflict.',
    },
    {
      name: 'Push, then use',
      code: ['fn main() {', '    let mut list = vec![1, 2, 3];', '    let first = &list[0];', '    list.push(4);', '    println!("{first}");', '}'],
      borrow: [3, 5], owner: [2, 6], clash: 4, label: 'first',
      result: 'error[E0502]: cannot borrow `list` as mutable because\nit is also borrowed as immutable',
      say: 'Now first is used on line 5, so its region reaches past line 4. push needs list exclusively inside that region.',
    },
    {
      name: 'Outlives the owner',
      code: ['fn main() {', '    let r;', '    {', '        let x = 5;', '        r = &x;', '    }', '    println!("{r}");', '}'],
      borrow: [5, 7], owner: [4, 6], clash: 7, label: 'r',
      result: 'error[E0597]: `x` does not live long enough',
      say: 'r is used on line 7, but x is dropped at the brace on line 6. The region of the borrow must fit inside the life of x, and it does not.',
    },
  ];
  let at = $state(0);
  const p = $derived(programs[at]);
  const inside = (line: number, [a, b]: number[]) => line >= a && line <= b;
</script>
<div class="board">
  <p>Choose a program. The bars show where <code>{p.label}</code> is borrowed, and where its owner lives.</p>
  <div class="row">{#each programs as x, i}<button type="button" aria-pressed={at === i} onclick={() => (at = i)}>{x.name}</button>{/each}</div>
  <div class="lines" aria-hidden="true">
    {#each p.code as text, i}
      <span class="n">{i + 1}</span>
      <span class="bar owner" class:on={inside(i + 1, p.owner)}></span>
      <span class="bar borrow" class:on={inside(i + 1, p.borrow)} class:clash={p.clash === i + 1}></span>
      <span class="code mono" class:clash={p.clash === i + 1}>{text}</span>
    {/each}
  </div>
  <p class="key"><span class="bar owner on"></span> owner lives <span class="bar borrow on"></span> region of the borrow <span class="bar borrow clash"></span> conflict</p>
  <pre class="result">{p.result}</pre>
  <p class="say" aria-live="polite">The borrow lives on lines {p.borrow[0]} to {p.borrow[1]}, the owner on lines {p.owner[0]} to {p.owner[1]}. {p.say}</p>
</div>
<style>
  .lines { display: grid; grid-template-columns: 1.6rem 0.4rem 0.4rem 1fr; column-gap: 0.4rem; align-items: stretch; overflow-x: auto; }
  .n { color: var(--soft); text-align: right; font-variant-numeric: tabular-nums; }
  .bar { display: block; border-radius: 2px; }
  .bar.owner.on { background: var(--owner); }
  .bar.borrow.on { background: var(--shared-on-mat); }
  .bar.borrow.clash { background: var(--mut-on-mat); }
  .code { white-space: pre; padding-left: 0.4rem; }
  .code.clash { text-decoration: underline wavy var(--mut-on-mat); }
  .key { display: flex; flex-wrap: wrap; align-items: center; gap: 0.4rem 0.6rem; color: var(--soft); font-size: 0.9rem; }
  .key .bar { display: inline-block; width: 0.4rem; height: 1em; }
  .result { min-height: 3.2em; white-space: pre-wrap; }
</style>
