<script lang="ts">
  // Results from real runs with rustc 1.100.1 (edition 2024).
  interface OptionSpec {
    id: string;
    name: string;
    safe: boolean;
    slotType: string;
    slotValue: string;
    initKind: string;
    access: string;
    code: string;
    output: string;
    say: string;
  }

  const options: OptionSpec[] = [
    {
      id: 'static_mut',
      name: 'static mut',
      safe: false,
      slotType: 'static mut COUNTER: usize',
      slotValue: '0',
      initKind: 'const value',
      access: 'unsafe + &raw only (Rust 2024 denies & / &mut)',
      code: `static mut COUNTER: usize = 0;
unsafe {
    COUNTER += 1;
    println!("{COUNTER}"); // implicit &COUNTER
}`,
      output: `error: creating a shared reference to mutable static
  = note: \`#[deny(static_mut_refs)]\` (part of \`#[deny(rust_2024_compatibility)]\`) on by default`,
      say: 'In Rust 2024, taking any & or &mut to a static mut—even implicitly inside println!—is a compile error. Raw pointers (&raw mut) still risk data races and re-entrancy UB.',
    },
    {
      id: 'atomic',
      name: 'AtomicUsize',
      safe: true,
      slotType: 'static HITS: AtomicUsize',
      slotValue: '1',
      initKind: 'const AtomicUsize::new(0)',
      access: 'safe, lock-free across threads',
      code: `static HITS: AtomicUsize = AtomicUsize::new(0);
let n = HITS.fetch_add(1, Ordering::Relaxed) + 1;
println!("hits={n}");`,
      output: 'hits=1',
      say: 'AtomicUsize is Sync and lock-free. Use atomics for global counters, flags, and small numbers without any unsafe code.',
    },
    {
      id: 'mutex',
      name: 'Mutex<T>',
      safe: true,
      slotType: 'static LOG: Mutex<Vec<&str>>',
      slotValue: '["start"]',
      initKind: 'const Mutex::new(Vec::new())',
      access: 'safe, exclusive lock across threads',
      code: `static LOG: Mutex<Vec<&'static str>> = Mutex::new(Vec::new());
LOG.lock().unwrap().push("start");
println!("{:?}", LOG.lock().unwrap());`,
      output: '["start"]',
      say: 'Mutex::new is const, so any Send value with a const constructor (like Vec::new) can live in a static Mutex and be mutated safely from any thread.',
    },
    {
      id: 'oncelock',
      name: 'OnceLock<T>',
      safe: true,
      slotType: 'static PORT: OnceLock<u16>',
      slotValue: '8080 (set once)',
      initKind: 'empty at start; set once at run time',
      access: 'safe, shared &T reads after set()',
      code: `static PORT: OnceLock<u16> = OnceLock::new();
PORT.set(8080).unwrap();
println!("{:?}", PORT.get());`,
      output: 'Some(8080)',
      say: 'OnceLock starts empty and lets you write a runtime value once (for example, parsed CLI flags). After set(), every thread reads &T without locking.',
    },
    {
      id: 'lazylock',
      name: 'LazyLock<T>',
      safe: true,
      slotType: 'static GREETING: LazyLock<String>',
      slotValue: '"ready on 8080"',
      initKind: 'closure runs once on first deref',
      access: 'safe, derefs directly to &T',
      code: `static GREETING: LazyLock<String> = LazyLock::new(|| {
    format!("ready on {}", PORT.get().copied().unwrap_or(80))
});
println!("{}", *GREETING);`,
      output: 'ready on 8080',
      say: 'LazyLock pairs OnceLock with an initialiser closure that runs automatically on the first read, synchronised across threads.',
    },
  ];

  let at = $state(0);
  const now = $derived(options[at]);
</script>

<div class="board">
  <p>Compare <code>static mut</code> in Rust 2024 against its four safe replacements.</p>

  <div class="row" role="group" aria-label="Global state mechanism">
    {#each options as opt, i}
      <button type="button" class="mono" aria-pressed={at === i} onclick={() => (at = i)}>{opt.name}</button>
    {/each}
  </div>

  <div class="diagram" aria-live="polite">
    <div class="slot-box" class:safe={now.safe}>
      <div class="slot-head">
        <span class="mono">{now.slotType}</span>
        <span class="badge mono" class:ok={now.safe}>{now.safe ? 'safe + Sync' : 'unsafe (static mut)'}</span>
      </div>
      <div class="mem-row">
        <span class="addr mono">fixed static address</span>
        <span class="paper val">{now.slotValue}</span>
      </div>
      <div class="meta">
        <span><b>Init:</b> {now.initKind}</span>
        <span><b>Access:</b> {now.access}</span>
      </div>
    </div>

    <div class="panels">
      <div class="panel">
        <span class="label">Code</span>
        <pre class="snip">{now.code}</pre>
      </div>
      <div class="panel">
        <span class="label">rustc 1.100.1 (edition 2024)</span>
        <pre class="snip">{now.output}</pre>
      </div>
    </div>
  </div>

  <p class="say" aria-live="polite">{now.say}</p>
</div>

<style>
  .diagram { display: grid; gap: 0.75rem; }
  .slot-box {
    background: var(--panel);
    border: 1px solid var(--line);
    border-left: 4px solid var(--off);
    border-radius: var(--radius-s);
    padding: 0.75rem 0.85rem;
    display: grid;
    gap: 0.6rem;
  }
  .slot-box.safe { border-left-color: var(--good); }
  .slot-head { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 0.4rem; align-items: center; font-size: 0.9rem; }
  .badge {
    font-size: 0.78rem;
    padding: 0.1rem 0.45rem;
    border-radius: 4px;
    border: 1px solid var(--line);
    color: var(--soft);
  }
  .badge.ok { border-color: var(--good); color: var(--good); }
  .mem-row { display: flex; flex-wrap: wrap; align-items: center; gap: 0.6rem; }
  .addr { font-size: 0.8rem; color: var(--soft); }
  .val { padding: 0.3rem 0.7rem; border-radius: 4px; font-size: 0.9rem; }
  .meta { display: grid; gap: 0.2rem; font-size: 0.88rem; color: var(--soft); }
  .meta b { color: var(--ink); font-weight: 650; }
  .panels {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.65rem;
  }
  .panel { display: grid; gap: 0.3rem; align-content: start; }
  .label { color: var(--soft); font-size: 0.82rem; }
  .snip {
    background: var(--panel);
    border: 1px solid var(--line);
    border-radius: var(--radius-s);
    padding: 0.6rem 0.75rem;
    font-size: 0.84rem;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
  }
  @media (max-width: 42rem) {
    .panels { grid-template-columns: minmax(0, 1fr); }
  }
</style>
