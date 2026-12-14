<script lang="ts">
  let left = $state(false);
  let right = $state(true);
  let op = $state<'&&' | '||' | '&' | '|'>('&&');
  const and = $derived(op[0] === '&');
  const skips = $derived(op.length === 2 && (and ? !left : left));
  const result = $derived(and ? left && right : left || right);
</script>
<div class="board">
  <div class="row"><button type="button" class="mono" onclick={() => (left = !left)}>a() gives {left}</button><button type="button" class="mono" onclick={() => (right = !right)}>b() gives {right}</button></div>
  <div class="row" role="group" aria-label="Operator">{#each ['&&', '||', '&', '|'] as const as o}<button type="button" class="mono" aria-pressed={op === o} onclick={() => (op = o)}>{o}</button>{/each}</div>
  <pre>boolean r = a() {op} b();</pre>
  <ol aria-live="polite"><li>a() runs: <b>{left}</b></li><li class:skipped={skips}>{skips ? 'b() is never called' : 'b() runs: '}{#if !skips}<b>{right}</b>{/if}</li><li>r is <b>{result}</b></li></ol>
  <p class="say" aria-live="polite">{skips ? `${left} on the left decides it. Java saves the second call.` : op.length === 1 ? `A single ${op} always calls both sides.` : `${left} on the left does not decide it, so Java needs the right side.`}</p>
</div>
<style>ol { margin: 0; padding-left: 1.4rem; } .skipped { color: var(--soft); }</style>
