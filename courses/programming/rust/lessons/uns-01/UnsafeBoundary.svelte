<script lang="ts">
  // Results from real runs with rustc 1.100.1 (edition 2024).
  // Verified split_at_mut (sound & panic on mid=5), borrow-checker E0499 inside unsafe, and all five unsafe abilities.
  interface Ability {
    name: string;
    extra: boolean;
    code: string;
    check: string;
    say: string;
  }

  const abilities: Ability[] = [
    {
      name: '1. Dereference raw pointer',
      extra: true,
      code: 'let p = &raw const x;\nlet v = unsafe { *p };',
      check: 'Compiles. Prints 7.',
      say: 'Creating *const T or *mut T is safe. Following it with *p requires unsafe because the compiler cannot prove it is valid and aligned.',
    },
    {
      name: '2. Call unsafe fn',
      extra: true,
      code: 'unsafe fn raw_read(p: *const i32) -> i32 { unsafe { *p } }\nlet v = unsafe { raw_read(p) };',
      check: 'Compiles. Prints 7.',
      say: 'An unsafe function has caller preconditions that Rust cannot check. The unsafe block marks where you uphold them.',
    },
    {
      name: '3. Access static mut',
      extra: true,
      code: 'static mut COUNTER: u32 = 0;\nunsafe { COUNTER += 1; }',
      check: 'Compiles. Increments COUNTER to 1.',
      say: 'Any thread can reach a mutable static at the same time, so reading or writing it can race unless you synchronise it.',
    },
    {
      name: '4. Implement unsafe trait',
      extra: true,
      code: 'unsafe trait Marker {}\nunsafe impl Marker for i32 {}',
      check: 'Compiles. i32 now satisfies Marker.',
      say: 'An unsafe trait carries an invariant that other unsafe code relies on. You promise your type keeps that invariant.',
    },
    {
      name: '5. Read union field',
      extra: true,
      code: 'union Word { a: u32, b: [u8; 4] }\nlet bytes = unsafe { w.b };',
      check: 'Compiles. Prints [4, 3, 2, 1] for 0x0102_0304.',
      say: 'A union does not record which field was written last, so reading a field requires you to guarantee its bytes are valid.',
    },
    {
      name: 'Still checked: borrows',
      extra: false,
      code: 'unsafe { (&mut values[..mid], &mut values[mid..]) }',
      check: 'error[E0499]: cannot borrow `*values` as mutable more than once at a time',
      say: 'unsafe never disables the borrow checker or the type checker. References inside an unsafe block obey the exact same rules.',
    },
  ];

  let at = $state(0);
  const now = $derived(abilities[at]);

  let sound = $state(true);
</script>

<div class="board">
  <p>Inspect the <strong>soundness boundary</strong> of <code>split_at_mut</code>, then click each ability below.</p>

  <div class="row" role="group" aria-label="Wrapper soundness">
    <button type="button" aria-pressed={sound} onclick={() => (sound = true)}>Sound wrapper (with assert!)</button>
    <button type="button" aria-pressed={!sound} onclick={() => (sound = false)}>Unsound wrapper (no check)</button>
  </div>

  <div class="boundary" aria-live="polite">
    <div class="zone safe">
      <span class="tag">Safe caller</span>
      <code>split_at_mut(&amp;mut nums, 5)</code>
    </div>
    <div class="arrow" aria-hidden="true">↓</div>
    <div class="zone" class:guard={sound} class:danger={!sound}>
      <span class="tag">{sound ? 'Checked boundary (safe code)' : 'Missing boundary check'}</span>
      {#if sound}
        <code>assert!(mid &lt;= len);</code>
        <p class="detail">Stops with a panic before unsafe runs. No safe caller can cause undefined behaviour.</p>
      {:else}
        <code>// assert!(mid &lt;= len) removed</code>
        <p class="detail">Out-of-bounds mid reaches ptr.add(mid) and from_raw_parts_mut. A safe caller can now trigger undefined behaviour.</p>
      {/if}
    </div>
    <div class="arrow" aria-hidden="true">↓</div>
    <div class="zone inner">
      <span class="tag">Small unsafe block</span>
      <code>slice::from_raw_parts_mut(ptr, mid)</code>
      <code>slice::from_raw_parts_mut(ptr.add(mid), len - mid)</code>
    </div>
  </div>

  <hr />

  <p>The five operations unlocked by <code>unsafe</code> (and one rule that stays on):</p>
  <div class="row" role="group" aria-label="Unsafe abilities">
    {#each abilities as item, i}
      <button type="button" aria-pressed={at === i} onclick={() => (at = i)}>{item.name}</button>
    {/each}
  </div>

  <div class="panel" class:blocked={!now.extra} aria-live="polite">
    <span class="badge mono">{now.extra ? 'Unlocked by unsafe' : 'Not unlocked by unsafe'}</span>
    <pre class="code">{now.code}</pre>
    <pre class="res">{now.check}</pre>
  </div>
  <p class="say" aria-live="polite">{now.say}</p>
</div>

<style>
  .boundary { display: grid; gap: 0.4rem; }
  .arrow { text-align: center; color: var(--soft); font-weight: 700; line-height: 1; }
  .zone {
    background: var(--panel);
    border: 1.5px solid var(--line);
    border-left: 4px solid var(--line);
    border-radius: var(--radius-s);
    padding: 0.65rem 0.85rem;
    display: grid;
    gap: 0.3rem;
  }
  .zone.safe { border-left-color: var(--shared-on-mat); }
  .zone.guard { border-left-color: var(--good); }
  .zone.danger { border-left-color: var(--mut); }
  .zone.inner { border-left-color: var(--owner); }
  .tag { font-size: 0.84rem; color: var(--soft); font-weight: 600; }
  .zone code { font-size: 0.9rem; overflow-wrap: anywhere; }
  .detail { font-size: 0.92rem; color: var(--soft); }
  hr { border: 0; border-top: 1px solid var(--line); margin: 0.15rem 0; }
  .panel {
    background: var(--panel);
    border: 1.5px solid var(--line);
    border-left: 4px solid var(--good);
    border-radius: var(--radius-s);
    padding: 0.75rem 0.85rem;
    display: grid;
    gap: 0.55rem;
  }
  .panel.blocked { border-left-color: var(--mut); }
  .badge { font-size: 0.82rem; color: var(--soft); }
  .code, .res {
    background: var(--code-bg);
    border: 1px solid var(--line);
    border-radius: 5px;
    padding: 0.55rem 0.7rem;
    font-size: 0.88rem;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
  }
  .res { color: var(--soft); }
</style>
