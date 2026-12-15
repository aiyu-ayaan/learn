<script lang="ts">
  // Which copies of show the compiler makes. Checked with nm on real builds (rustc 1.100.1, debug):
  // all four calls gave show::<i32>, show::<f64> and show::<&str>; show(7) and show(8) alone gave show::<i32>.
  const calls = [
    { code: 'show(7);', type: 'i32' },
    { code: 'show(2.5);', type: 'f64' },
    { code: 'show("hi");', type: '&str' },
    { code: 'show(8);', type: 'i32' },
  ];
  let on = $state([true, true, true, true]);
  const types = $derived([...new Set(calls.filter((_, i) => on[i]).map((c) => c.type))]);
</script>
<div class="board">
  <p>Turn each call in <code>main</code> on or off.</p>
  <div class="row">{#each calls as c, i}<button type="button" class="mono" aria-pressed={on[i]} onclick={() => (on[i] = !on[i])}>{c.code}</button>{/each}</div>
  <pre>fn show&lt;T: Display&gt;(value: T) {'{'}{'\n'}    println!("[{'{'}value{'}'}]");{'\n}'}</pre>
  <p>In the compiled program:</p>
  <div class="copies" aria-live="polite">
    {#each types as t (t)}<span class="paper mono">show::&lt;{t}&gt;</span>{:else}<span class="none">no copy of show at all</span>{/each}
  </div>
  <p class="say" aria-live="polite">{types.length === 0 ? 'Nothing calls show, so the compiler makes no machine code for it.' : `${on.filter(Boolean).length} ${on.filter(Boolean).length === 1 ? 'call gives' : 'calls give'} ${types.length} ${types.length === 1 ? 'copy' : 'copies'}: one for each type, however often it is used.`}</p>
</div>
<style>
  .copies { display: flex; flex-wrap: wrap; gap: 0.75rem; min-height: 2.6rem; }
  .paper { padding: 0.3rem 0.9rem; line-height: 2rem; }
  .none { color: var(--soft); line-height: 2.6rem; }
</style>
