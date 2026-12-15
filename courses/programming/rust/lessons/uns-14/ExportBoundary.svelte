<script lang="ts">
  // Results from real runs with rustc 1.100.1 (edition 2024) and gcc 13.3.0.
  type Topic = 'abi' | 'callbacks' | 'variadics' | 'unwinding';

  interface Panel {
    id: Topic;
    label: string;
    rustCode: string;
    cCode: string;
    rule: string;
    result: string;
    say: string;
  }

  const panels: Panel[] = [
    {
      id: 'abi',
      label: 'ABI & linkage',
      rustCode: '#[unsafe(no_mangle)]\npub extern "C" fn apply_cb(x: i32, ...) -> i32',
      cCode: 'extern int32_t apply_cb(int32_t x, ...);\n// linked with libmath_ffi.a (staticlib)',
      rule: '#[unsafe(no_mangle)] exports the exact symbol name; extern "C" sets the C calling convention.',
      result: 'gcc main.c libmath_ffi.a -o app -lpthread -ldl -lm  -> links cleanly',
      say: 'Without #[unsafe(no_mangle)], Rust mangles the symbol name and the C linker fails with undefined reference. Without extern "C", Rust may pass arguments in registers C does not expect.',
    },
    {
      id: 'callbacks',
      label: 'Callbacks',
      rustCode: 'cb: Option<extern "C" fn(i32) -> i32>',
      cCode: 'static int32_t triple(int32_t v) { return v * 3; }\napply_cb(7, triple);  apply_cb(7, NULL);',
      rule: 'Option<extern "C" fn(...)> uses the null-pointer niche, so C NULL maps straight to None.',
      result: 'with cb: 21\nwith NULL: 7',
      say: 'A bare extern "C" fn pointer cannot be null in Rust. Wrapping it in Option handles C NULL pointers safely with zero extra bytes.',
    },
    {
      id: 'variadics',
      label: 'Variadics',
      rustCode: '#[unsafe(no_mangle)]\npub unsafe extern "C" fn sum_va(count: i32, mut args: ...) -> i32 {\n    ... args.next_arg::<i32>() ...\n}',
      cCode: 'extern int32_t sum_va(int32_t count, ...);\nsum_va(4, 10, 20, 30, 5);',
      rule: 'Stable since Rust 1.99: read C varargs with args.next_arg::<T>() inside unsafe.',
      result: 'sum_va(4, 10, 20, 30, 5) = 65',
      say: 'C variadic calls carry no type tags at run time. The caller and next_arg::<T>() must agree on the count and exact types.',
    },
    {
      id: 'unwinding',
      label: 'Unwinding',
      rustCode: 'extern "C" fn panic_abort() { panic!(...); }          // aborts (exit 134)\nextern "C" fn safe_div(...) { catch_unwind(...) }     // returns -1\nextern "C-unwind" fn may_unwind(...) { ... }          // unwinds across compatible ABI',
      cCode: 'printf("safe_div(12, 0): %d\\n", safe_div(12, 0));',
      rule: 'Unwinding out of extern "C" aborts the process. Catch panics with catch_unwind or use extern "C-unwind".',
      result: 'safe_div(12, 0): -1   |   panic_abort(): Aborted (exit 134)',
      say: 'C has no Rust unwinding runtime. Convert panics into error codes with std::panic::catch_unwind at the boundary, or use extern "C-unwind" only when foreign frames support unwinding.',
    },
  ];

  let at = $state<Topic>('abi');
  const now = $derived(panels.find((p) => p.id === at) ?? panels[0]);
</script>

<div class="board">
  <p>Select a boundary mechanism to see the Rust export, the C caller, and the real result on <code>rustc 1.100.1</code>.</p>

  <div class="row" role="group" aria-label="C to Rust export mechanism">
    {#each panels as p}
      <button type="button" aria-pressed={at === p.id} onclick={() => (at = p.id)}>
        {p.label}
      </button>
    {/each}
  </div>

  <div class="split">
    <div class="box rust">
      <span class="tag mono">Rust library</span>
      <pre class="code mono">{now.rustCode}</pre>
    </div>
    <div class="box c">
      <span class="tag mono">C caller</span>
      <pre class="code mono">{now.cCode}</pre>
    </div>
  </div>

  <div class="meta">
    <div class="rule-line">{now.rule}</div>
    <pre class="out mono" aria-live="polite">{now.result}</pre>
  </div>

  <p class="say" aria-live="polite">{now.say}</p>
</div>

<style>
  .split {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.75rem;
  }
  .box {
    background: var(--panel);
    border: 1.5px solid var(--line);
    border-radius: var(--radius-s);
    padding: 0.75rem;
    display: grid;
    gap: 0.45rem;
    align-content: start;
    min-width: 0;
  }
  .box.rust { border-top: 3px solid var(--owner); }
  .box.c { border-top: 3px solid var(--shared-on-mat); }
  .tag { font-size: 0.85rem; color: var(--soft); font-weight: 700; }
  .code {
    font-size: 0.84rem;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
    margin: 0;
  }
  .meta {
    background: var(--panel);
    border: 1px solid var(--line);
    border-radius: var(--radius-s);
    padding: 0.75rem;
    display: grid;
    gap: 0.5rem;
    min-width: 0;
  }
  .rule-line { font-size: 0.92rem; color: var(--ink); }
  .out {
    background: var(--raised);
    border: 1px solid var(--line);
    border-radius: 5px;
    padding: 0.5rem 0.65rem;
    font-size: 0.84rem;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
    margin: 0;
    color: var(--good);
  }
  @media (max-width: 42rem) {
    .split { grid-template-columns: minmax(0, 1fr); }
  }
</style>
