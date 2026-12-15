<script lang="ts">
  // Results from real runs with rustc 1.100.1 (edition 2024):
  // assert_send / assert_sync checks and real E0277 errors from thread::spawn and thread::scope.
  interface Row {
    type: string;
    send: boolean;
    sync: boolean;
    moveNote: string;
    shareNote: string;
    check: string;
    say: string;
  }

  const rows: Row[] = [
    {
      type: 'String',
      send: true,
      sync: true,
      moveNote: 'Safe: one owner moves to the new thread.',
      shareNote: 'Safe: &String is read-only.',
      check: 'assert_send::<String>() and assert_sync::<String>() compile.',
      say: 'Ordinary owned data with no unsynchronised interior mutability is both Send and Sync.',
    },
    {
      type: 'Rc<String>',
      send: false,
      sync: false,
      moveNote: 'Blocked: its non-atomic counter could race with another clone.',
      shareNote: 'Blocked: cloning &Rc<String> on another thread mutates the same plain counter.',
      check: 'error[E0277]: `Rc<String>` cannot be sent between threads safely\n  = help: the trait `Send` is not implemented for `Rc<String>`',
      say: 'Rc updates its reference count with plain non-atomic arithmetic, so Rust forbids moving or sharing it across threads.',
    },
    {
      type: 'RefCell<i32>',
      send: true,
      sync: false,
      moveNote: 'Safe: moving ownership leaves only one thread able to borrow it.',
      shareNote: 'Blocked: two threads calling borrow_mut() through &RefCell would race on its borrow flag.',
      check: 'error[E0277]: `RefCell<i32>` cannot be shared between threads safely\n  = help: the trait `Sync` is not implemented for `RefCell<i32>`\n  = note: required for `&RefCell<i32>` to implement `Send`',
      say: 'RefCell is Send (one thread owns it at a time), but not Sync (its run-time borrow counter is not atomic).',
    },
    {
      type: 'Arc<String>',
      send: true,
      sync: true,
      moveNote: 'Safe: atomic strong count lets clones live on different threads.',
      shareNote: 'Safe: &Arc<String> only gives shared access to String, which is Sync.',
      check: 'assert_send::<Arc<String>>() and assert_sync::<Arc<String>>() compile.',
      say: 'Arc<T> is Send and Sync when T is both Send and Sync, because its reference counter is atomic.',
    },
    {
      type: 'Arc<RefCell<i32>>',
      send: false,
      sync: false,
      moveNote: 'Blocked: Arc lets two threads reach &RefCell<i32>, which requires RefCell<i32>: Sync.',
      shareNote: 'Blocked: RefCell<i32> is not Sync.',
      check: 'error[E0277]: `RefCell<i32>` cannot be shared between threads safely\n  = note: required for `Arc<RefCell<i32>>` to implement `Send`',
      say: 'Wrapping RefCell in Arc does not make it thread-safe. Arc<T> needs T: Sync too; swap RefCell for Mutex.',
    },
    {
      type: 'Mutex<i32>',
      send: true,
      sync: true,
      moveNote: 'Safe: ownership of the lock and its value can move.',
      shareNote: 'Safe: &Mutex<T> serialises access through lock(), so even Mutex<RefCell<i32>> is Sync.',
      check: 'assert_send::<Mutex<i32>>() and assert_sync::<Mutex<RefCell<i32>>>() compile.',
      say: 'Mutex<T> turns T: Send into Sync by guaranteeing only one thread can access T at a time.',
    },
    {
      type: "MutexGuard<'_, i32>",
      send: false,
      sync: true,
      moveNote: 'Blocked: on many platforms, a mutex must be unlocked by the same thread that locked it.',
      shareNote: 'Safe: &MutexGuard only gives &i32 while the locking thread still holds the lock.',
      check: "error[E0277]: `std::sync::MutexGuard<'_, i32>` cannot be sent between threads safely\n  = help: the trait `Send` is not implemented for `std::sync::MutexGuard<'_, i32>`",
      say: 'MutexGuard is the opposite of RefCell: Sync (when T: Sync), but not Send, so you cannot unlock on a different thread.',
    },
    {
      type: '*const i32',
      send: false,
      sync: false,
      moveNote: 'Blocked: raw pointers carry no ownership or aliasing guarantees.',
      shareNote: 'Blocked: raw pointers opt out of both Send and Sync by default.',
      check: 'error[E0277]: `*const i32` cannot be sent between threads safely\nerror[E0277]: `*const i32` cannot be shared between threads safely',
      say: 'Raw pointers are neither Send nor Sync by default, so types containing them must opt in explicitly with unsafe.',
    },
  ];

  let at = $state(1);
  const now = $derived(rows[at]);
</script>

<div class="board">
  <p>Choose a type to inspect its <code>Send</code> and <code>Sync</code> bounds and what <code>rustc 1.100.1</code> says.</p>

  <div class="matrix" role="group" aria-label="Types and their Send and Sync status">
    {#each rows as row, i}
      <button type="button" class="item" aria-pressed={at === i} onclick={() => (at = i)}>
        <span class="mono name">{row.type}</span>
        <span class="badges">
          <span class="badge mono" class:ok={row.send}>{row.send ? 'Send' : '!Send'}</span>
          <span class="badge mono" class:ok={row.sync}>{row.sync ? 'Sync' : '!Sync'}</span>
        </span>
      </button>
    {/each}
  </div>

  <div class="detail" aria-live="polite">
    <div class="card" class:yes={now.send}>
      <span class="label">Move to another thread (<code>Send</code>)</span>
      <span class="status mono">{now.send ? 'allowed' : 'refused'}</span>
      <p>{now.moveNote}</p>
    </div>
    <div class="card" class:yes={now.sync}>
      <span class="label">Share <code>&amp;T</code> across threads (<code>Sync</code>)</span>
      <span class="status mono">{now.sync ? 'allowed' : 'refused'}</span>
      <p>{now.shareNote}</p>
    </div>
  </div>

  <pre class="check" aria-live="polite">{now.check}</pre>
  <p class="say" aria-live="polite">{now.say}</p>
</div>

<style>
  .matrix {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(12.5rem, 1fr));
    gap: 0.45rem;
  }
  .item {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 0.35rem;
    text-align: left;
    padding: 0.55rem 0.7rem;
  }
  .name { font-size: 0.9rem; overflow-wrap: anywhere; }
  .badges { display: flex; flex-wrap: wrap; gap: 0.3rem; }
  .badge {
    font-size: 0.78rem;
    padding: 0.1rem 0.4rem;
    border-radius: 4px;
    border: 1px solid var(--line);
    color: var(--soft);
  }
  .badge.ok { border-color: var(--good); color: var(--good); }
  .item[aria-pressed='true'] .badge { border-color: var(--page); color: var(--page); opacity: 0.85; }
  .item[aria-pressed='true'] .badge.ok { border-color: var(--page); color: var(--page); opacity: 1; }
  .detail {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.6rem;
  }
  .card {
    background: var(--panel);
    border: 1px solid var(--line);
    border-left: 4px solid var(--off);
    border-radius: var(--radius-s);
    padding: 0.65rem 0.75rem;
    display: grid;
    gap: 0.25rem;
    align-content: start;
  }
  .card.yes { border-left-color: var(--good); }
  .label { color: var(--soft); font-size: 0.85rem; }
  .status { font-weight: 700; font-size: 0.9rem; }
  .card p { font-size: 0.92rem; }
  .check {
    background: var(--panel);
    border: 1px solid var(--line);
    border-radius: var(--radius-s);
    padding: 0.65rem 0.8rem;
    font-size: 0.88rem;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
  }
  @media (max-width: 38rem) {
    .detail { grid-template-columns: minmax(0, 1fr); }
  }
</style>
