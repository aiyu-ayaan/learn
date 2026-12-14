<script lang="ts">
  const texts = [
    { text: 'hi', say: 'Letters of the English alphabet take one byte each. Here all three counts agree, which hides the difference.' },
    { text: 'né', say: 'é takes two bytes. So byte 2 is not a letter, but the second half of one.' },
    { text: '日本', say: 'Each of these takes three bytes.' },
    { text: 'é', label: 'e + accent', say: 'It looks like é, but it is an e followed by an accent: two char values. Rust says it is not equal to the é with one.' },
    { text: '👍🏽', say: 'One picture made of two char values: the hand, and the colour.' },
  ];
  let at = $state(1);
  let cut = $state(2);
  const now = $derived(texts[at]);
  const bytes = $derived([...now.text].flatMap((c, i) => Array.from(new TextEncoder().encode(c), (b, j) => ({ b, char: i, first: j === 0 }))));
  const chars = $derived([...now.text]);
  const seen = $derived([...new Intl.Segmenter('en', { granularity: 'grapheme' }).segment(now.text)].length);
  const ok = $derived(cut === bytes.length || bytes[cut].first);
  const code = (c: string) => `U+${c.codePointAt(0)!.toString(16).toUpperCase().padStart(4, '0')}`;
  function choose(i: number) { at = i; cut = Math.min(cut, new TextEncoder().encode(texts[i].text).length); }
</script>
<div class="board">
  <p>Choose a text.</p>
  <div class="row">{#each texts as t, i}<button type="button" aria-pressed={at === i} onclick={() => choose(i)}>{t.label ?? t.text}</button>{/each}</div>
  <div class="chars" aria-live="polite">
    {#each chars as c, i}<div class="char">
      <p class="mono">{code(c)}</p>
      <div class="bytes">{#each bytes as x, k}{#if x.char === i}<span class="paper" class:out={k >= cut}>{x.b.toString(16)}<small>{k}</small></span>{/if}{/each}</div>
    </div>{/each}
  </div>
  <dl><dt class="mono">s.len()</dt><dd>{bytes.length} bytes</dd><dt class="mono">s.chars().count()</dt><dd>{chars.length} char values</dd><dt>What a reader sees</dt><dd>{seen}</dd></dl>
  <p class="say" aria-live="polite">{now.say}</p>
  <div class="row cut"><span class="mono">&amp;s[0..{cut}]</span>
    <button type="button" aria-label="Cut one byte earlier" disabled={cut === 0} onclick={() => cut--}>−</button>
    <button type="button" aria-label="Cut one byte later" disabled={cut === bytes.length} onclick={() => cut++}>+</button></div>
  <p class="say" aria-live="polite">{#if ok}The cut is between two characters, so it works.{:else}<b>Panic.</b> Byte {cut} is in the middle of a character.{/if}</p>
</div>
<style>
  .chars { display: flex; flex-wrap: wrap; gap: 1rem; min-height: 6.5rem; }
  .char { border-top: 3px solid var(--good); padding-top: 0.4rem; }
  .bytes { display: flex; gap: 2px; margin-top: 0.4rem; }
  .bytes span { display: grid; justify-items: center; min-width: 2.6rem; padding: 0.4rem; }
  .bytes small { font-weight: 400; } .out { opacity: 0.45; }
  dl { display: grid; grid-template-columns: auto 1fr; gap: 0.3rem 1.2rem; margin: 0; } dd { margin: 0; font-weight: 700; }
  .cut { border-top: 1px solid var(--line); padding-top: 1rem; } .board .cut button { min-width: 2.75rem; }
  button:disabled { opacity: 0.45; cursor: default; }
</style>
