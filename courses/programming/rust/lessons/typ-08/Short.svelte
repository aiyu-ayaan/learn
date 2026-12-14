<script lang="ts">
  // Every pair was compiled with rustc 1.100.1, edition 2024.
  const forms = [
    { name: 'if let', use: 'One case matters', short: 'if let Some(name) = seat {\n    println!("{name}");\n}', long: 'match seat {\n    Some(name) => {\n        println!("{name}");\n    }\n    None => {}\n}', say: 'Runs the block when the pattern fits. An else block is allowed too.' },
    { name: 'while let', use: 'Repeat while it fits', short: 'while let Some(top) = stack.pop() {\n    println!("{top}");\n}', long: 'loop {\n    match stack.pop() {\n        Some(top) => println!("{top}"),\n        None => break,\n    }\n}', say: 'pop gives Some until the list is empty. The first None ends the loop.' },
    { name: 'let else', use: 'Leave when it does not fit', short: 'let Some(name) = seat else {\n    return;\n};\nprintln!("{name}");', long: 'let name = match seat {\n    Some(name) => name,\n    None => return,\n};\nprintln!("{name}");', say: 'After this line, name is a normal variable. The good case is not inside a block.' },
    { name: 'Let chain', use: 'Several conditions', short: 'if let Some(n) = seat && n > 10 {\n    println!("{n}");\n}', long: 'if let Some(n) = seat {\n    if n > 10 {\n        println!("{n}");\n    }\n}', say: 'Join patterns and conditions with &&. This needs the 2024 edition.' },
    { name: 'matches!', use: 'Only yes or no', short: 'let taken = matches!(seat, Some(_));', long: 'let taken = match seat {\n    Some(_) => true,\n    _ => false,\n};', say: 'A macro that gives a bool. It is useful in conditions and in tests.' },
  ];
  let at = $state(0);
  const now = $derived(forms[at]);
</script>
<div class="board">
  <div class="row">{#each forms as f, i}<button type="button" class="mono" aria-pressed={at === i} onclick={() => (at = i)}>{f.name}</button>{/each}</div>
  <p><b class="use">{now.use}</b></p>
  <div class="two">
    <div><p>Short</p><pre>{now.short}</pre></div>
    <div><p>The same in full</p><pre>{now.long}</pre></div>
  </div>
  <p class="say" aria-live="polite">{now.say}</p>
</div>
<style>
  .use { font-size: 1.4rem; }
  .two { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 1.5rem; align-items: start; }
  .two p { color: var(--soft); margin-bottom: 0.4rem; }
  pre { white-space: pre-wrap; overflow-wrap: anywhere; min-height: 9.5em; }
  @media (max-width: 48rem) { .two { grid-template-columns: minmax(0, 1fr); } .two > div:first-child pre { min-height: 6.5em; } }
</style>
