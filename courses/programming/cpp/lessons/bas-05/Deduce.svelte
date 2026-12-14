<script lang="ts">
  const inits = [
    { code: 'n', decl: 'int n = 5;', type: 'int', konst: false },
    { code: 'c', decl: 'const int c = 5;', type: 'int', konst: true },
    { code: 'r', decl: 'const int& r = n;', type: 'int', konst: true },
    { code: '"hi"', decl: '', type: 'const char*', konst: false, text: true },
  ];
  const forms = ['auto', 'auto&', 'const auto&'];
  let i = $state(1);
  let f = $state(0);
  const from = $derived(inits[i]);
  const form = $derived(forms[f]);
  const type = $derived(
    from.text ? (f === 0 ? 'const char*' : 'const char (&)[3]')
      : f === 0 ? from.type : f === 1 ? `${from.konst ? 'const ' : ''}${from.type}&` : `const ${from.type}&`,
  );
  const say = $derived(
    from.text ? (f === 0 ? 'A text in quotes becomes a pointer to its first letter. It is not a std::string.' : 'A reference keeps the array: two letters and a zero at the end.')
      : f === 0 ? (from.konst ? `x is a copy of its own. The const${from.code === 'r' ? ' and the reference are' : ' is'} dropped, so x may change.` : 'x is a copy of its own.')
      : f === 1 ? (from.konst ? 'No copy. The const stays, because x must not open a way to change a constant.' : 'No copy. x is another name for n, and can change it.')
      : 'No copy, and x cannot change anything. A good choice for reading large objects.',
  );
</script>
<div class="board">
  <div class="row" role="group" aria-label="Declaration">{#each forms as t, k}<button type="button" class="mono" aria-pressed={f === k} onclick={() => (f = k)}>{t}</button>{/each}</div>
  <div class="row" role="group" aria-label="Value">{#each inits as t, k}<button type="button" class="mono" aria-pressed={i === k} onclick={() => (i = k)}>{t.code}</button>{/each}</div>
  <pre>{from.code === 'r' ? 'int n = 5;\n' : ''}{from.decl ? `${from.decl}\n` : ''}{form} x = {from.code};</pre>
  <p aria-live="polite">x has the type <b class="mono">{type}</b></p>
  <p class="say" aria-live="polite">{say}</p>
</div>
<style>pre { min-height: 4.8em; white-space: pre-wrap; } b { color: var(--good); }</style>
