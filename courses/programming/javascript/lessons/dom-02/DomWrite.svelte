<script lang="ts">
  type Prop = 'textContent' | 'innerHTML';

  const samples = [
    {
      label: 'Buy milk',
      text: 'Buy milk',
      textDom: 'Buy milk',
      htmlDom: 'Buy milk',
      renderedText: 'Buy milk',
      renderedHtml: 'Buy milk',
    },
    {
      label: '<b>Sale</b>',
      text: '<b>Sale</b>',
      textDom: '&lt;b&gt;Sale&lt;/b&gt;',
      htmlDom: '<b>Sale</b>',
      renderedText: '<b>Sale</b>',
      renderedHtml: 'Sale (bold element)',
    },
    {
      label: '<img onerror=...>',
      text: '<img src=x onerror="void 0">Hello',
      textDom: '&lt;img src=x onerror="void 0"&gt;Hello',
      htmlDom: '<img src="x" onerror="void 0">Hello',
      renderedText: '<img src=x onerror="void 0">Hello',
      renderedHtml: '[broken <img> element with onerror] + "Hello"',
    },
  ];

  let sampleIndex = $state(2);
  let prop = $state<Prop>('textContent');

  const sample = $derived(samples[sampleIndex]);
  const domOut = $derived(prop === 'textContent' ? sample.textDom : sample.htmlDom);
  const viewOut = $derived(prop === 'textContent' ? sample.renderedText : sample.renderedHtml);
  const say = $derived(
    prop === 'textContent'
      ? 'textContent escapes < and > into one #text node. The browser never parses tags or runs handlers.'
      : 'innerHTML parses the string as HTML and builds live element nodes, including event attributes like onerror.'
  );
</script>

<div class="board">
  <div class="row">
    {#each samples as s, i}
      <button type="button" class="mono" aria-pressed={sampleIndex === i} onclick={() => (sampleIndex = i)}>
        {s.label}
      </button>
    {/each}
  </div>

  <div class="row">
    <button type="button" class="mono" aria-pressed={prop === 'textContent'} onclick={() => (prop = 'textContent')}>
      el.textContent = input
    </button>
    <button type="button" class="mono" aria-pressed={prop === 'innerHTML'} onclick={() => (prop = 'innerHTML')}>
      el.innerHTML = input
    </button>
  </div>

  <div class="grid">
    <div class="box">
      <span class="lbl">Resulting el.innerHTML</span>
      <pre class="mono">{domOut}</pre>
    </div>
    <div class="paper preview">
      <span class="lbl-dark">On the page</span>
      <p>{viewOut}</p>
    </div>
  </div>

  <p class="say" aria-live="polite">{say}</p>
</div>

<style>
  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr));
    gap: 0.75rem;
  }
  .box {
    border: 1.5px solid var(--line);
    border-radius: var(--radius-s);
    padding: 0.75rem;
    background: var(--panel);
    min-width: 0;
  }
  .preview {
    border-radius: var(--radius-s);
    padding: 0.75rem;
    font-weight: 400;
    min-width: 0;
    overflow-wrap: anywhere;
  }
  .lbl, .lbl-dark {
    display: block;
    font-size: 0.8rem;
    margin-bottom: 0.35rem;
  }
  .lbl { color: var(--soft); }
  .lbl-dark { color: var(--off); font-family: var(--text); }
  pre {
    white-space: pre-wrap;
    overflow-wrap: anywhere;
  }
</style>
