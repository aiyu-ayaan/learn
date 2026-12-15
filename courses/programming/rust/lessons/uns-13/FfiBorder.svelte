<script lang="ts">
  // Results from real runs with rustc 1.100.1 (edition 2024) and gcc 13.3.0.
  type Mode = 'borrow' | 'return' | 'mismatch';

  interface View {
    id: Mode;
    label: string;
    direction: string;
    rustSide: string;
    cSide: string;
    bytes: string[];
    allocator: string;
    freedBy: string;
    ok: boolean;
    say: string;
  }

  const views: View[] = [
    {
      id: 'borrow',
      label: 'Rust -> C (borrow)',
      direction: 'Rust allocates CString, lends *const c_char to C',
      rustSide: 'let name = CString::new("Rust")?; c_byte_len(name.as_ptr()); // Rust drops name',
      cSide: 'size_t c_byte_len(const char *s) { return strlen(s); }',
      bytes: ['R', 'u', 's', 't', '\\0'],
      allocator: 'Rust global allocator',
      freedBy: 'Rust (Drop on CString)',
      ok: true,
      say: 'CString appends a trailing NUL byte (0x00) and lends a borrowed *const c_char. Rust keeps ownership and frees the buffer after C returns.',
    },
    {
      id: 'return',
      label: 'C -> Rust (return)',
      direction: 'C calls malloc, Rust reads via CStr, C calls free',
      rustSide: 'let s = CStr::from_ptr(raw).to_string_lossy().into_owned(); free_banner(raw);',
      cSide: 'char *make_banner(...) { malloc(...); }  void free_banner(char *p) { free(p); }',
      bytes: ['H', 'e', 'l', 'l', 'o', ',', ' ', 'R', 'u', 's', 't', '\\0'],
      allocator: 'C malloc',
      freedBy: 'C free (via free_banner)',
      ok: true,
      say: 'C owns the malloc buffer. Rust borrows it with CStr::from_ptr, copies the bytes into an owned Rust String, and hands the raw pointer back to C to free.',
    },
    {
      id: 'mismatch',
      label: 'Wrong allocator (UB)',
      direction: 'C calls malloc, Rust tries CString::from_raw(raw)',
      rustSide: 'let bad = CString::from_raw(raw); // UB: frees C malloc memory with Rust allocator',
      cSide: 'char *make_banner(...) { return malloc(n); }',
      bytes: ['H', 'e', 'l', 'l', 'o', ',', ' ', 'R', 'u', 's', 't', '\\0'],
      allocator: 'C malloc',
      freedBy: 'Rust allocator (MISMATCH: UB)',
      ok: false,
      say: 'CString::from_raw may only receive a pointer created by CString::into_raw. Freeing a C malloc pointer through Rust is undefined behaviour because the two sides may use different allocators.',
    },
  ];

  let at = $state<Mode>('borrow');
  const now = $derived(views.find((v) => v.id === at) ?? views[0]);
</script>

<div class="board">
  <p>Inspect how NUL-terminated bytes and ownership cross the Rust and C boundary.</p>

  <div class="row" role="group" aria-label="FFI ownership scenario">
    {#each views as v}
      <button type="button" aria-pressed={at === v.id} onclick={() => (at = v.id)}>
        {v.label}
      </button>
    {/each}
  </div>

  <div class="split">
    <div class="side rust">
      <span class="tag mono">Rust side</span>
      <pre class="code mono">{now.rustSide}</pre>
    </div>
    <div class="side c">
      <span class="tag mono">C side (extern "C")</span>
      <pre class="code mono">{now.cSide}</pre>
    </div>
  </div>

  <div class="mem-box">
    <div class="mem-head">
      <span class="mono">Heap bytes across the border</span>
      <span class="mono soft">{now.direction}</span>
    </div>
    <div class="cells" aria-label="Bytes in memory including trailing NUL">
      {#each now.bytes as b, i}
        <span class="cell paper" class:nul={i === now.bytes.length - 1}>{b}</span>
      {/each}
    </div>
    <div class="owner-row">
      <span class="pill mono">Allocated by: {now.allocator}</span>
      <span class="pill mono" class:good={now.ok} class:bad={!now.ok}>Freed by: {now.freedBy}</span>
    </div>
  </div>

  <p class="say" aria-live="polite">{now.say}</p>
</div>

<style>
  .split {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.75rem;
  }
  .side {
    background: var(--panel);
    border: 1.5px solid var(--line);
    border-radius: var(--radius-s);
    padding: 0.75rem;
    display: grid;
    gap: 0.45rem;
    align-content: start;
    min-width: 0;
  }
  .side.rust { border-top: 3px solid var(--owner); }
  .side.c { border-top: 3px solid var(--shared-on-mat); }
  .tag { font-size: 0.85rem; color: var(--soft); font-weight: 700; }
  .code {
    font-size: 0.85rem;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
    margin: 0;
  }
  .mem-box {
    background: var(--panel);
    border: 1px solid var(--line);
    border-radius: var(--radius-s);
    padding: 0.75rem;
    display: grid;
    gap: 0.6rem;
    min-width: 0;
  }
  .mem-head {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 0.4rem;
    font-size: 0.86rem;
  }
  .soft { color: var(--soft); }
  .cells {
    display: flex;
    flex-wrap: wrap;
    gap: 0.25rem;
  }
  .cell {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 1.85rem;
    height: 1.95rem;
    padding: 0 0.25rem;
    border-radius: 4px;
    border: 1px solid var(--paper-rule);
    font-size: 0.85rem;
  }
  .cell.nul {
    border: 2px solid var(--owner);
  }
  .owner-row {
    display: flex;
    flex-wrap: wrap;
    gap: 0.45rem;
  }
  .pill {
    font-size: 0.82rem;
    padding: 0.2rem 0.55rem;
    border-radius: 4px;
    border: 1px solid var(--line);
    background: var(--raised);
  }
  .pill.good { border-color: var(--good); color: var(--good); }
  .pill.bad { border-color: var(--mut); color: var(--mut-on-mat); }
  @media (max-width: 42rem) {
    .split { grid-template-columns: minmax(0, 1fr); }
  }
</style>
