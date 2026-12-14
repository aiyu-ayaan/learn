<script lang="ts">
  const values: (boolean | string)[] = [true, false, 'A', '7', 'é', '€', '🦀'];
  const hex = (n: number, width: number) => n.toString(16).toUpperCase().padStart(width, '0');
  let at = $state(2);
  const value = $derived(values[at]);
  const number = $derived(typeof value === 'string' ? value.codePointAt(0)! : Number(value));
  // The lowest byte comes first, as on the usual processors.
  const bytes = $derived(Array.from({ length: typeof value === 'string' ? 4 : 1 }, (_, i) => hex((number >> (8 * i)) & 0xff, 2)));
  const text = $derived(typeof value === 'string' ? [...new TextEncoder().encode(value)].map((b) => hex(b, 2)) : []);
  const show = (v: boolean | string) => (typeof v === 'string' ? `'${v}'` : String(v));
</script>
<div class="board">
  <div class="row">{#each values as v, i}<button type="button" class="mono" aria-pressed={at === i} onclick={() => (at = i)}>{show(v)}</button>{/each}</div>
  <div class="out" aria-live="polite">
    <p><b class="mono">{typeof value === 'string' ? 'char' : 'bool'}</b>, {bytes.length} {bytes.length === 1 ? 'byte' : 'bytes'}</p>
    <div class="cells" aria-label={`Bytes: ${bytes.join(' ')}`}>{#each bytes as b}<span class="paper">{b}</span>{/each}</div>
    {#if typeof value === 'string'}
      <p>The same character inside a <code>String</code>, {text.length} {text.length === 1 ? 'byte' : 'bytes'}</p>
      <div class="cells" aria-label={`Bytes in a String: ${text.join(' ')}`}>{#each text as b}<span class="paper">{b}</span>{/each}</div>
    {/if}
  </div>
  <p class="say">{#if typeof value === 'string'}Its number is {number}, written U+{hex(number, 4)}. A char always takes 4 bytes, for every character.{:else}{value} is stored as {number}. The other 254 patterns of the byte are never used.{/if}</p>
</div>
<style>
  .out { display: grid; gap: 0.6rem; align-content: start; min-height: 13rem; }
  .out p { margin: 0.4rem 0 0 !important; }
  .cells { display: flex; gap: 2px; }
  .cells span { width: 4rem; line-height: 3rem; text-align: center; font-size: 1.15rem; }
</style>
