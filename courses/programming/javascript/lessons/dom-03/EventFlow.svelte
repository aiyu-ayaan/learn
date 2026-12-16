<script lang="ts">
  let useCapture = $state(true);
  let stopBubble = $state(false);

  const logs = $derived.by(() => {
    const out: string[] = [];
    if (useCapture) out.push('1. #box (capture phase)');
    out.push('2. #btn (target: SPAN, currentTarget: BUTTON)');
    if (!stopBubble) out.push('3. #box (bubble phase)');
    return out;
  });

  const say = $derived.by(() => {
    if (stopBubble) {
      return 'stopPropagation() stops the event at #btn, so #box never sees the bubble phase.';
    }
    if (useCapture) {
      return 'Capturing goes down (#box capture), then the target runs (#btn), then bubbling goes back up (#box bubble).';
    }
    return 'Without a capture listener, listeners run from the target (#btn) up to its ancestors (#box).';
  });
</script>

<div class="board">
  <div class="row">
    <button type="button" aria-pressed={useCapture} onclick={() => (useCapture = !useCapture)}>
      #box capture: {useCapture ? 'on' : 'off'}
    </button>
    <button type="button" aria-pressed={stopBubble} onclick={() => (stopBubble = !stopBubble)}>
      stopPropagation() on #btn: {stopBubble ? 'on' : 'off'}
    </button>
  </div>

  <div class="nest">
    <div class="ring mono">&lt;div id="box"&gt;
      <div class="ring inner mono">&lt;button id="btn"&gt;
        <span class="target mono">&lt;span&gt;Save&lt;/span&gt; (clicked)</span>
      &lt;/button&gt;</div>
    &lt;/div&gt;</div>
  </div>

  <div class="box">
    <span class="lbl">Listener order when &lt;span&gt; is clicked</span>
    <pre class="mono" aria-live="polite">{logs.join('\n')}</pre>
  </div>

  <p class="say" aria-live="polite">{say}</p>
</div>

<style>
  .nest {
    display: grid;
  }
  .ring {
    border: 1.5px solid var(--line);
    border-radius: var(--radius-s);
    padding: 0.65rem 0.8rem;
    background: var(--panel);
    display: grid;
    gap: 0.5rem;
    font-size: 0.92rem;
  }
  .ring.inner {
    background: var(--raised);
  }
  .target {
    display: inline-block;
    padding: 0.35rem 0.6rem;
    border-radius: 5px;
    background: var(--paper);
    color: var(--paper-ink);
    font-weight: 700;
  }
  .box {
    border: 1.5px solid var(--line);
    border-radius: var(--radius-s);
    padding: 0.75rem;
    background: var(--panel);
  }
  .lbl {
    display: block;
    font-size: 0.8rem;
    color: var(--soft);
    margin-bottom: 0.35rem;
  }
  pre {
    white-space: pre-wrap;
    overflow-wrap: anywhere;
  }
</style>
