<script lang="ts">
  // Results from real runs with go1.22.2 linux/amd64.
  const modes = [
    { id: 'w', label: 'fmt.Errorf("...: %w", err)', wraps: true },
    { id: 'v', label: 'fmt.Errorf("...: %v", err)', wraps: false },
  ] as const;

  const checks = [
    {
      id: 'eq',
      label: 'w == strconv.ErrSyntax',
      result: { w: 'false', v: 'false' },
      say: {
        w: '== compares only the outer wrapper returned by fmt.Errorf, not the strconv.ErrSyntax inside it.',
        v: '== compares the outer error value, which is a plain text error from fmt.Errorf.',
      },
    },
    {
      id: 'is',
      label: 'errors.Is(w, strconv.ErrSyntax)',
      result: { w: 'true', v: 'false' },
      say: {
        w: 'errors.Is walks the Unwrap chain created by %w and finds strconv.ErrSyntax.',
        v: '%v formats the inner error as text and drops the link, so errors.Is stops at the outer error.',
      },
    },
    {
      id: 'as',
      label: 'errors.As(w, &ne)',
      result: { w: 'true (ne.Num = "abc")', v: 'false' },
      say: {
        w: 'errors.As walks the %w chain, matches *strconv.NumError, and sets ne so you can read ne.Num.',
        v: 'Because %v broke the chain, errors.As cannot reach the *strconv.NumError inside.',
      },
    },
  ] as const;

  let modeIdx = $state(0);
  let checkIdx = $state(1);

  const mode = $derived(modes[modeIdx]);
  const check = $derived(checks[checkIdx]);
  const res = $derived(check.result[mode.id]);
  const explanation = $derived(check.say[mode.id]);
</script>

<div class="board">
  <div class="row" role="group" aria-label="Format verb">
    {#each modes as m, i}
      <button type="button" class="mono" aria-pressed={modeIdx === i} onclick={() => (modeIdx = i)}>{m.label}</button>
    {/each}
  </div>
  <div class="row" role="group" aria-label="How to inspect">
    {#each checks as c, i}
      <button type="button" class="mono" aria-pressed={checkIdx === i} onclick={() => (checkIdx = i)}>{c.label}</button>
    {/each}
  </div>

  <div class="chain" aria-label="Error chain">
    <div class="paper node">
      <span class="tag">outer</span>
      <span class="mono">parse port "abc": ...</span>
    </div>
    <div class="link mono" class:broken={!mode.wraps}>
      {mode.wraps ? '── Unwrap() ──▶' : '── (text only, no link) ✕'}
    </div>
    <div class="paper node" class:dim={!mode.wraps}>
      <span class="tag">inner</span>
      <span class="mono">*strconv.NumError &#123;Num: "abc", Err: ErrSyntax&#125;</span>
    </div>
  </div>

  <p class="mono out" aria-live="polite">Result: <strong>{res}</strong></p>
  <p class="say" aria-live="polite">{explanation}</p>
</div>

<style>
  .chain { display: flex; flex-wrap: wrap; align-items: center; gap: 0.6rem; margin: 0.5rem 0; }
  .node { padding: 0.55rem 0.75rem; display: flex; flex-direction: column; gap: 0.2rem; }
  .node.dim { opacity: 0.45; }
  .tag { font-size: 0.72rem; text-transform: uppercase; letter-spacing: 0.04em; opacity: 0.7; }
  .link { font-size: 0.85rem; color: var(--good); }
  .link.broken { color: var(--soft); }
  .out { font-size: 1.05rem; }
</style>
