<script lang="ts">
  // Results from real runs with rustc 1.100.1 on Linux (edition 2024).
  // Shows open modes (File::open, File::create, OpenOptions) and advisory file locks (File::lock_shared, File::lock).
  type ModeKey = 'open' | 'create' | 'append' | 'create_new';
  type DiskState = 'exists' | 'missing';

  interface Outcome {
    ok: boolean;
    result: string;
    after: string;
    say: string;
  }

  const modes: { key: ModeKey; label: string; call: string; outcomes: Record<DiskState, Outcome> }[] = [
    {
      key: 'open',
      label: 'File::open',
      call: 'File::open(path)',
      outcomes: {
        exists: {
          ok: true,
          result: 'Ok(File) — read-only handle',
          after: '"old\\n" (unchanged)',
          say: 'File::open opens an existing file for reading. Calling write_all on it fails at run time with Bad file descriptor.',
        },
        missing: {
          ok: false,
          result: 'Err(ErrorKind::NotFound)',
          after: '(still missing)',
          say: 'File::open never creates a file. When the path does not exist, it returns ErrorKind::NotFound.',
        },
      },
    },
    {
      key: 'create',
      label: 'File::create',
      call: 'File::create(path) + write_all(b"new\\n")',
      outcomes: {
        exists: {
          ok: true,
          result: 'Ok(File) — truncated to 0 bytes, write-only',
          after: '"new\\n" (old bytes replaced)',
          say: 'File::create wipes an existing file to zero bytes before writing. The earlier "old\\n" is gone.',
        },
        missing: {
          ok: true,
          result: 'Ok(File) — created, write-only',
          after: '"new\\n" (new file)',
          say: 'When the file does not exist, File::create creates it and opens it for writing.',
        },
      },
    },
    {
      key: 'append',
      label: 'OpenOptions::append',
      call: 'OpenOptions::new().append(true).create(true).open(path) + write_all(b"more\\n")',
      outcomes: {
        exists: {
          ok: true,
          result: 'Ok(File) — writes go to the end',
          after: '"old\\nmore\\n"',
          say: 'append(true) keeps existing bytes and moves every write to the end of the file.',
        },
        missing: {
          ok: true,
          result: 'Ok(File) — created, writes go to the end',
          after: '"more\\n" (new file)',
          say: 'Adding create(true) creates the file when it is missing. Without create(true), append on a missing file returns NotFound.',
        },
      },
    },
    {
      key: 'create_new',
      label: 'OpenOptions::create_new',
      call: 'OpenOptions::new().write(true).create_new(true).open(path)',
      outcomes: {
        exists: {
          ok: false,
          result: 'Err(ErrorKind::AlreadyExists)',
          after: '"old\\n" (protected)',
          say: 'create_new(true) refuses to overwrite an existing file. The check and creation happen as one step in the OS.',
        },
        missing: {
          ok: true,
          result: 'Ok(File) — created cleanly',
          after: '"" (empty new file)',
          say: 'When the path is free, create_new(true) creates the file and returns Ok.',
        },
      },
    },
  ];

  const locks = [
    {
      key: 'shared' as const,
      label: 'Handle A: a.lock_shared()',
      rows: [
        { actor: 'Handle C: c.try_lock_shared()', outcome: 'Ok(())', ok: true, note: 'Many readers can hold shared locks together.' },
        { actor: 'Handle B: b.try_lock()', outcome: 'Err(TryLockError::WouldBlock)', ok: false, note: 'An exclusive lock waits until every shared lock is released.' },
        { actor: 'Unlocked fs::read_to_string', outcome: 'Ok("before\\n")', ok: true, note: 'On Linux, File locks are advisory: code that does not lock is not stopped.' },
      ],
      say: 'Shared locks allow other shared locks at the same time, and block exclusive locks until unlocked or dropped.',
    },
    {
      key: 'exclusive' as const,
      label: 'Handle A: a.lock()',
      rows: [
        { actor: 'Handle C: c.try_lock_shared()', outcome: 'Err(TryLockError::WouldBlock)', ok: false, note: 'No shared lock can enter while an exclusive lock is held.' },
        { actor: 'Handle B: b.try_lock()', outcome: 'Err(TryLockError::WouldBlock)', ok: false, note: 'Only one handle can hold an exclusive lock at a time.' },
        { actor: 'Unlocked fs::read_to_string', outcome: 'Ok("before\\n")', ok: true, note: 'On Linux, locks are advisory: every cooperating process must call lock or lock_shared.' },
      ],
      say: 'An exclusive lock blocks both shared and exclusive lock attempts from other handles until unlock() or drop(a).',
    },
  ];

  let modeIdx = $state(0);
  let disk = $state<DiskState>('exists');
  let lockIdx = $state(0);

  const currentMode = $derived(modes[modeIdx]);
  const outcome = $derived(currentMode.outcomes[disk]);
  const currentLock = $derived(locks[lockIdx]);
</script>

<div class="board">
  <p>Choose how you open a file and whether it already exists on disk.</p>
  <div class="row" role="group" aria-label="Open mode">
    {#each modes as m, i}
      <button type="button" class="mono" aria-pressed={modeIdx === i} onclick={() => (modeIdx = i)}>{m.label}</button>
    {/each}
  </div>
  <div class="row" role="group" aria-label="Initial file state">
    <button type="button" aria-pressed={disk === 'exists'} onclick={() => (disk = 'exists')}>File exists ("old\n")</button>
    <button type="button" aria-pressed={disk === 'missing'} onclick={() => (disk = 'missing')}>File is missing</button>
  </div>

  <div class="grid" aria-live="polite">
    <div class="card">
      <span class="tag">Before</span>
      <span class="mono">{disk === 'exists' ? 'exists.txt: "old\\n"' : 'missing.txt: (none)'}</span>
    </div>
    <div class="card" class:good={outcome.ok} class:bad={!outcome.ok}>
      <span class="tag">Return value</span>
      <span class="mono">{outcome.result}</span>
    </div>
    <div class="card">
      <span class="tag">On disk after</span>
      <span class="mono">{outcome.after}</span>
    </div>
  </div>
  <p class="call mono">{currentMode.call}</p>
  <p class="say" aria-live="polite">{outcome.say}</p>

  <hr />

  <p>Now hold a lock on one handle and see what other handles observe on Linux.</p>
  <div class="row" role="group" aria-label="Held lock type">
    {#each locks as l, i}
      <button type="button" class="mono" aria-pressed={lockIdx === i} onclick={() => (lockIdx = i)}>{l.label}</button>
    {/each}
  </div>
  <ul class="locks" aria-live="polite">
    {#each currentLock.rows as r}
      <li class:yes={r.ok}>
        <span class="mono">{r.actor}</span>
        <b class="mono">{r.outcome}</b>
        <span class="note">{r.note}</span>
      </li>
    {/each}
  </ul>
  <p class="say" aria-live="polite">{currentLock.say}</p>
</div>

<style>
  .grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 0.6rem; }
  .card { background: var(--panel); border: 1.5px solid var(--line); border-radius: var(--radius-s); padding: 0.7rem 0.85rem; display: grid; gap: 0.25rem; min-width: 0; }
  .card.good { border-color: var(--good); }
  .card.bad { border-color: var(--mut-on-mat); }
  .tag { font-size: 0.85rem; color: var(--soft); }
  .call { color: var(--soft); font-size: 0.9rem; overflow-wrap: anywhere; }
  hr { border: 0; border-top: 1px solid var(--line); margin: 0.25rem 0; }
  .locks { list-style: none; margin: 0; padding: 0; border-top: 1px solid var(--line); }
  .locks li { margin: 0 !important; display: grid; grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr); gap: 0.2rem 0.75rem; padding: 0.65rem 0.8rem; border-bottom: 1px solid var(--line); border-left: 4px solid var(--mut-on-mat); }
  .locks li.yes { border-left-color: var(--good); }
  .locks b { font-weight: 700; overflow-wrap: anywhere; }
  .note { grid-column: 1 / -1; color: var(--soft); font-size: 0.92rem; }
  @media (max-width: 48rem) {
    .grid { grid-template-columns: minmax(0, 1fr); }
    .locks li { grid-template-columns: minmax(0, 1fr); }
  }
</style>
