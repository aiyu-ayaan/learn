<script lang="ts">
  // Checked with rustc 1.100.1. Places: the module itself, its parent, the rest of the crate, another crate.
  const levels = [
    { code: 'fn open()', reach: 1, say: 'Without pub, only the module vault and the modules inside it can use it.' },
    { code: 'pub(super) fn open()', reach: 2, say: 'The parent module can use it too.' },
    { code: 'pub(crate) fn open()', reach: 3, say: 'Everything in your crate can use it. Other crates cannot.' },
    { code: 'pub fn open()', reach: 4, say: 'Everybody can use it, if all the modules on the path are pub too.' },
  ];
  const places = [
    { name: 'crate::bank::vault', who: 'the module itself' },
    { name: 'crate::bank', who: 'its parent' },
    { name: 'crate::shop', who: 'another module' },
    { name: 'another crate', who: 'a project that uses yours' },
  ];
  let at = $state(0);
  const now = $derived(levels[at]);
</script>
<div class="board">
  <p>A function stands in <code>crate::bank::vault</code>. Who may call it?</p>
  <div class="row">{#each levels as l, i}<button type="button" class="mono" aria-pressed={at === i} onclick={() => (at = i)}>{l.code.replace(' fn open()', '').replace('fn open()', 'nothing')}</button>{/each}</div>
  <p class="mono code">{now.code}</p>
  <ul aria-live="polite">{#each places as p, i}<li class:yes={i < now.reach}><span class="mono">{p.name}</span><span>{p.who}</span><b>{i < now.reach ? 'may call it' : 'E0603'}</b></li>{/each}</ul>
  <p class="say" aria-live="polite">{now.say}</p>
</div>
<style>
  .code { font-size: 1.2rem; font-weight: 700; }
  ul { list-style: none; margin: 0; padding: 0; border-top: 1px solid var(--line); }
  li { margin: 0 !important; display: grid; grid-template-columns: minmax(0, 2fr) minmax(0, 2fr) 7rem; gap: 0.2rem 1rem; padding: 0.6rem 0.8rem; border-bottom: 1px solid var(--line); border-left: 4px solid transparent; color: var(--off); }
  .yes { border-left-color: var(--good); color: var(--ink); }
  @media (max-width: 48rem) { li { grid-template-columns: minmax(0, 1fr) auto; } li span:first-child { grid-column: 1 / -1; } }
</style>
