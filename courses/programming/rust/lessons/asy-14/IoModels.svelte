<script lang="ts">
  // Results from real runs with rustc 1.100.1 (edition 2024) and tokio 1.54.1 (mio 1.2.5), plus Linux io_uring(7) docs.
  interface Model {
    id: 'readiness' | 'completion';
    label: string;
    os: string;
    crates: string;
    steps: { who: string; action: string; highlight?: boolean }[];
    bufferRule: string;
    say: string;
  }

  const models: Model[] = [
    {
      id: 'readiness',
      label: 'Readiness (epoll / kqueue)',
      os: 'Linux epoll, macOS/BSD kqueue',
      crates: 'Mio + Tokio default reactor',
      steps: [
        { who: '1. Task', action: 'Calls non-blocking read(&mut buf) -> WouldBlock; registers fd with reactor.' },
        { who: '2. Kernel', action: 'Watches fd with epoll_wait / kevent until bytes arrive in the socket buffer.' },
        { who: '3. Reactor', action: 'Wakes the task: "fd is readable now".', highlight: true },
        { who: '4. Task', action: 'Polls again and calls read(&mut buf) syscall to copy bytes into user memory.' },
      ],
      bufferRule: 'Borrowed &mut [u8] is safe: the kernel only touches the buffer during the synchronous read() call on step 4, never while the future is Pending.',
      say: 'Readiness notifications tell user space when an operation will not block. If the future is dropped while Pending, the kernel holds no pointer to your stack buffer.',
    },
    {
      id: 'completion',
      label: 'Completion (io_uring)',
      os: 'Linux io_uring (and Windows IOCP)',
      crates: 'tokio-uring (and compio / glommio)',
      steps: [
        { who: '1. Task', action: 'Moves an owned buffer (Vec<u8>) into a submission queue entry (SQE).' },
        { who: '2. Kernel', action: 'Performs the read asynchronously and writes directly into that buffer.', highlight: true },
        { who: '3. Kernel', action: 'Posts a completion queue entry (CQE) with the byte count when done.' },
        { who: '4. Task', action: 'Wakes up and gets both the byte count and the owned buffer back.' },
      ],
      bufferRule: 'Owned buffer required: if the future is dropped while the kernel is still writing into memory, freeing a borrowed stack slice would cause use-after-free.',
      say: 'Completion-based I/O submits work and buffer ownership to the kernel up front. Fewer syscalls are needed, and regular disk files work asynchronously too — at the cost of passing owned buffers instead of &mut [u8].',
    },
  ];

  let at = $state(0);
  const now = $derived(models[at]);
</script>

<div class="board">
  <p>Compare how the OS drives async I/O underneath a Rust runtime.</p>
  <div class="row" role="group" aria-label="Async I/O model">
    {#each models as m, i}
      <button type="button" class="mono" aria-pressed={at === i} onclick={() => (at = i)}>{m.label}</button>
    {/each}
  </div>

  <div class="meta">
    <div class="pill"><span class="tag">OS mechanism</span><span class="mono">{now.os}</span></div>
    <div class="pill"><span class="tag">Rust ecosystem</span><span class="mono">{now.crates}</span></div>
  </div>

  <ol class="flow" aria-label="{now.label} steps">
    {#each now.steps as s}
      <li class:hl={s.highlight}>
        <span class="who mono">{s.who}</span>
        <span>{s.action}</span>
      </li>
    {/each}
  </ol>

  <div class="rule-box">
    <span class="tag">Buffer ownership</span>
    <p>{now.bufferRule}</p>
  </div>

  <p class="say" aria-live="polite">{now.say}</p>
</div>

<style>
  .meta { display: grid; grid-template-columns: repeat(auto-fit, minmax(12rem, 1fr)); gap: 0.6rem; }
  .pill { background: var(--panel); border: 1px solid var(--line); border-radius: var(--radius-s); padding: 0.55rem 0.75rem; display: grid; gap: 0.15rem; min-width: 0; }
  .tag { font-size: 0.8rem; color: var(--soft); }
  .flow { list-style: none; margin: 0; padding: 0; display: grid; gap: 0.45rem; }
  .flow li { background: var(--panel); border: 1.5px solid var(--line); border-radius: var(--radius-s); padding: 0.6rem 0.8rem; display: grid; gap: 0.2rem; margin: 0 !important; }
  .flow li.hl { border-color: var(--good); background: var(--raised); }
  .who { font-size: 0.86rem; font-weight: 700; color: var(--soft); }
  .flow li.hl .who { color: var(--good); }
  .rule-box { background: var(--panel); border: 1.5px solid var(--owner); border-radius: var(--radius-s); padding: 0.65rem 0.85rem; display: grid; gap: 0.25rem; }
  .rule-box p { font-size: 0.94rem; }
</style>
