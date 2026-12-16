<script lang="ts">
  // Drawing of the Go/C boundary and cgo pointer passing rules (go1.22.2).
  const cases = [
    {
      name: 'C.CString + C.free',
      goSide: 'Go string "hello cgo"',
      arrow: 'copies bytes across boundary',
      cSide: 'C heap: "hello cgo\\0" (must call C.free)',
      ok: true,
      say: 'C.CString allocates on the C heap and copies the Go bytes. The Go garbage collector never frees C memory, so you must call defer C.free.',
    },
    {
      name: 'Flat Go pointer',
      goSide: 'Go var x int = 7 (no nested Go pointers)',
      arrow: 'cgo pins &x during the call',
      cSide: 'C receives *int, must not keep it after return',
      ok: true,
      say: 'You can pass a Go pointer to C if the value it points to contains no Go pointers, and C does not store the pointer after returning.',
    },
    {
      name: 'Go pointer to Go pointer',
      goSide: 'Box{p: &x} -> &b passed to C',
      arrow: 'blocked by cgocheck',
      cSide: 'panic: cgo argument has Go pointer to unpinned Go pointer',
      ok: false,
      say: 'If Go moves or collects x while C holds &b, C reads garbage. The runtime checks one level and panics before calling C.',
    },
    {
      name: 'runtime.Pinner',
      goSide: 'var pin runtime.Pinner; pin.Pin(&x); defer pin.Unpin()',
      arrow: 'pinned until Unpin()',
      cSide: 'C receives &b safely while x is pinned',
      ok: true,
      say: 'Go 1.21+ provides runtime.Pinner to pin nested Go objects for the duration of a C call, then unpin them when done.',
    },
  ];

  let at = $state(0);
  const now = $derived(cases[at]);
</script>

<div class="board">
  <div class="row" role="group" aria-label="cgo pointer case">
    {#each cases as c, i}
      <button type="button" class="mono" aria-pressed={at === i} onclick={() => (at = i)}>
        {c.name}
      </button>
    {/each}
  </div>

  <div class="boundary">
    <div class="side">
      <p class="label">Go memory (GC-managed)</p>
      <div class="paper mono box">{now.goSide}</div>
    </div>
    <div class="mid">
      <span class="badge mono" class:ok={now.ok} class:bad={!now.ok}>
        {now.ok ? 'Allowed' : 'Panics'}
      </span>
      <span class="arrow mono">{now.arrow}</span>
    </div>
    <div class="side">
      <p class="label">C memory (manual)</p>
      <div class="cbox mono">{now.cSide}</div>
    </div>
  </div>

  <p class="say" aria-live="polite">{now.say}</p>
</div>

<style>
  .boundary { display: grid; gap: 0.75rem; grid-template-columns: repeat(auto-fit, minmax(12rem, 1fr)); align-items: center; }
  .side { display: grid; gap: 0.4rem; }
  .label { color: var(--soft); font-size: 0.85rem; }
  .box, .cbox { padding: 0.7rem 0.85rem; border-radius: var(--radius-s); font-size: 0.88rem; }
  .cbox { border: 1.5px solid var(--line); color: var(--ink); }
  .mid { display: grid; gap: 0.35rem; justify-items: center; text-align: center; }
  .badge { padding: 0.2rem 0.6rem; border-radius: 999px; font-size: 0.8rem; font-weight: 700; }
  .badge.ok { border: 1.5px solid var(--good); color: var(--good); }
  .badge.bad { border: 1.5px solid var(--mut-on-mat); color: var(--mut-on-mat); }
  .arrow { color: var(--soft); font-size: 0.82rem; }
</style>
