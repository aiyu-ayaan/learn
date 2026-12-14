<script lang="ts">
  // Matches computed with the crate semver, which Cargo uses.
  const versions = ['0.0.3', '0.0.4', '0.2.3', '0.2.9', '0.3.0', '1.2.2', '1.2.3', '1.2.9', '1.4.0', '2.0.0'];
  const reqs = [
    { code: '1.2.3', fits: ['1.2.3', '1.2.9', '1.4.0'], say: 'The usual form. At least 1.2.3, and below 2.0.0. It is the same as ^1.2.3.' },
    { code: '~1.2.3', fits: ['1.2.3', '1.2.9'], say: 'Only repairs: the first two numbers must stay.' },
    { code: '=1.2.3', fits: ['1.2.3'], say: 'Exactly this one. You get no repairs, so use it only with a reason.' },
    { code: '>=1.2, <1.4', fits: ['1.2.2', '1.2.3', '1.2.9'], say: 'Your own limits, separated by a comma.' },
    { code: '0.2.3', fits: ['0.2.3', '0.2.9'], say: 'Below 1.0, the second number counts as the large step. 0.3.0 may break your code.' },
    { code: '0.0.3', fits: ['0.0.3'], say: 'With 0.0, every version may break your code.' },
    { code: '*', fits: versions, say: 'Anything. crates.io does not accept a package with such a dependency.' },
  ];
  let at = $state(0);
  const now = $derived(reqs[at]);
  const chosen = $derived(now.fits.at(-1));
</script>
<div class="board">
  <p>What stands in <code>Cargo.toml</code>?</p>
  <div class="row">{#each reqs as r, i}<button type="button" class="mono" aria-pressed={at === i} onclick={() => (at = i)}>"{r.code}"</button>{/each}</div>
  <ul aria-live="polite">{#each versions as v}<li class="mono" class:fits={now.fits.includes(v)} class:chosen={v === chosen}>{v}<small>{v === chosen ? 'chosen' : now.fits.includes(v) ? 'fits' : '–'}</small></li>{/each}</ul>
  <p class="say" aria-live="polite">{now.say}</p>
</div>
<style>
  ul { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(5.5rem, 1fr)); gap: 0.5rem; }
  li { margin: 0 !important; padding: 0.5rem 0.7rem; border: 1.5px dashed var(--line); color: var(--off); display: grid; }
  li small { font-family: var(--text); }
  .fits { border-style: solid; border-color: var(--good); color: var(--ink); }
  .chosen { background: var(--raised); font-weight: 700; }
</style>
