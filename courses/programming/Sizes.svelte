<script lang="ts">
  // How many bytes a type takes, and what fits in them. Shared by the lessons on basic types in C++ and Java.
  let { types }: { types: { name: string; bytes: number; from: string; to: string; say: string }[] } = $props();
  let at = $state(0);
  const now = $derived(types[at]);
</script>
<div class="board">
  <div class="row">{#each types as t, i}<button type="button" class="mono" aria-pressed={at === i} onclick={() => (at = i)}>{t.name}</button>{/each}</div>
  <p class="size" aria-live="polite"><b>{now.bytes}</b> {now.bytes === 1 ? 'byte' : 'bytes'}</p>
  <div class="bytes" aria-hidden="true">{#each { length: 8 } as _, i}<span class={i < now.bytes ? 'paper' : 'free'}></span>{/each}</div>
  <dl aria-live="polite"><dt>From</dt><dd class="mono">{now.from}</dd><dt>To</dt><dd class="mono">{now.to}</dd></dl>
  <p class="say" aria-live="polite">{now.say}</p>
</div>
<style>
  .size b { font-size: 1.6rem; } .bytes { display: grid; grid-template-columns: repeat(8, minmax(0, 2.6rem)); gap: 3px; }
  .bytes span { height: 2.6rem; } .free { border: 1.5px dashed var(--line); }
  dl { margin: 0; display: grid; grid-template-columns: 4rem minmax(0, 1fr); gap: 0.4rem; } dt { color: var(--soft); } dd { margin: 0; font-weight: 700; overflow-wrap: anywhere; }
</style>
