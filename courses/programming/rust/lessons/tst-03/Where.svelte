<script lang="ts">
  // Checked with rustc 1.100.1 and cargo 1.100.1. One package, four ways to compile its code: what each one can use.
  const things = [
    { name: 'pub fn add_two', note: 'public item' },
    { name: 'fn internal', note: 'private item' },
    { name: '[dependencies]', note: 'normal crates' },
    { name: '[dev-dependencies]', note: 'crates for tests' },
  ];
  const kinds = [
    { name: 'Unit test', where: 'src/lib.rs, in #[cfg(test)] mod tests', run: 'Running unittests src/lib.rs', sees: [true, true, true, true], no: ['', '', '', ''], say: 'The unit test is part of your crate, so it may use private items.' },
    { name: 'Integration test', where: 'tests/adding.rs, one crate per file', run: 'Running tests/adding.rs', sees: [true, false, true, true], no: ['', 'E0603', '', ''], say: 'Each file in tests/ is its own crate. Your library is a dependency of it, so it sees only what a user sees. A helper in tests/common/mod.rs is a module of that crate, not a test.' },
    { name: 'Doc test', where: '/// example in src/lib.rs', run: 'Doc-tests t3', sees: [true, false, true, true], no: ['', 'private', '', ''], say: 'A doc test is its own small crate, so it sees only pub items. Its dependencies are the same as for an integration test.' },
    { name: 'cargo build', where: 'src/lib.rs, outside the tests', run: 'no test runs', sees: [true, true, true, false], no: ['', '', '', 'E0433'], say: 'A normal build never links [dev-dependencies]. Code that needs one fails here, even when cargo test is green.' },
  ];
  let at = $state(0);
  const now = $derived(kinds[at]);
</script>
<div class="board">
  <p>One package has code in four places. Choose one, and see what it can use.</p>
  <div class="row">{#each kinds as k, i}<button type="button" aria-pressed={at === i} onclick={() => (at = i)}>{k.name}</button>{/each}</div>
  <p class="where"><span class="mono">{now.where}</span><span class="mono run">{now.run}</span></p>
  <ul aria-live="polite">{#each things as t, i}<li class:yes={now.sees[i]}><span class="mono">{t.name}</span><span>{t.note}</span><b>{now.sees[i] ? 'can use it' : `no: ${now.no[i]}`}</b></li>{/each}</ul>
  <p class="say" aria-live="polite">{now.say}</p>
</div>
<style>
  .where { display: grid; gap: 0.2rem; }
  .run { color: var(--soft); }
  ul { list-style: none; margin: 0; padding: 0; border-top: 1px solid var(--line); }
  li { margin: 0 !important; display: grid; grid-template-columns: minmax(0, 2fr) minmax(0, 2fr) 9rem; gap: 0.2rem 1rem; padding: 0.6rem 0.8rem; border-bottom: 1px solid var(--line); border-left: 4px solid transparent; color: var(--off); }
  .yes { border-left-color: var(--good); color: var(--ink); }
  @media (max-width: 48rem) { li { grid-template-columns: minmax(0, 1fr) auto; } li span:first-child { grid-column: 1 / -1; } }
</style>
