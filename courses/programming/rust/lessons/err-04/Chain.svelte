<script lang="ts">
  // Choose a text and a method, and see what the chain gives. Every result was printed by a real run with rustc 1.100.1.
  const inputs = ['42', '21', 'x'];
  const methods = [
    { name: 'map', code: 'r.map(|n| n * 2)', out: ['Ok(84)', 'Ok(42)', 'Err(ParseIntError { kind: InvalidDigit })'], say: 'map changes the value inside an Ok. An Err passes through untouched.' },
    { name: 'map_err', code: 'r.map_err(|e| e.to_string())', out: ['Ok(42)', 'Ok(21)', 'Err("invalid digit found in string")'], say: 'map_err changes the error inside an Err, here into a String. An Ok passes through untouched.' },
    { name: 'and_then', code: 'r.map_err(|e| e.to_string())\n .and_then(half)', out: ['Ok(21)', 'Err("21 is odd")', 'Err("invalid digit found in string")'], say: 'and_then runs a step that can fail too. Its Err comes out, or the Err from before.' },
    { name: 'unwrap_or', code: 'r.unwrap_or(0)', out: ['42', '21', '0'], say: 'unwrap_or gives the number, or the default you chose. The result is a plain i32, and the error is gone.' },
    { name: 'ok', code: 'r.ok()', out: ['Some(42)', 'Some(21)', 'None'], say: 'ok turns the Result into an Option. Ok becomes Some, and the error is dropped.' },
    { name: 'ok_or', code: 'r.ok().ok_or("no number")', out: ['Ok(42)', 'Ok(21)', 'Err("no number")'], say: 'ok_or goes the other way: from an Option to a Result, with the error you give for None.' },
  ];
  let input = $state(2);
  let method = $state(0);
  const now = $derived(methods[method]);
</script>
<div class="board">
  <p>Choose the text, then the method.</p>
  <div class="row">{#each inputs as t, i}<button type="button" class="mono" aria-pressed={input === i} onclick={() => (input = i)}>"{t}"</button>{/each}</div>
  <div class="row">{#each methods as m, i}<button type="button" class="mono" aria-pressed={method === i} onclick={() => (method = i)}>{m.name}</button>{/each}</div>
  <pre>let r: Result&lt;i32, ParseIntError&gt; = "{inputs[input]}".parse();{'\n'}{now.code}</pre>
  <p class="out" aria-live="polite"><span class="paper mono">{now.out[input]}</span></p>
  <p class="say" aria-live="polite">{now.say}</p>
</div>
<style>
  pre { min-height: 4.7em; }
  .out { min-height: 2.6rem; }
  .paper { display: inline-block; padding: 0.3rem 0.9rem; overflow-wrap: anywhere; }
</style>
