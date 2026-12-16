<script lang="ts">
  // Drawing of reflect.TypeOf and reflect.ValueOf on a User struct (go1.22.2).
  const modes = [
    {
      name: 'reflect.TypeOf(u)',
      kind: 'Type descriptor',
      addressable: false,
      fields: [
        { name: 'Name', type: 'string', tag: 'json:"name"', note: 'offset 0, 16 bytes' },
        { name: 'Age', type: 'int', tag: 'json:"age"', note: 'offset 16, 8 bytes' },
      ],
      say: 'TypeOf reads the static type descriptor compiled into the binary: field names, field types, and struct tags. No values are read here.',
    },
    {
      name: 'reflect.ValueOf(u)',
      kind: 'Value copy (not addressable)',
      addressable: false,
      fields: [
        { name: 'Name', type: 'string', tag: '"Ada"', note: 'CanSet() = false' },
        { name: 'Age', type: 'int', tag: '36', note: 'CanSet() = false' },
      ],
      say: 'Passing u by value copies it into an any interface. ValueOf wraps that copy, so you can read fields with Interface(), but SetInt panics.',
    },
    {
      name: 'reflect.ValueOf(&u).Elem()',
      kind: 'Pointer followed (addressable)',
      addressable: true,
      fields: [
        { name: 'Name', type: 'string', tag: '"Ada"', note: 'CanSet() = true' },
        { name: 'Age', type: 'int', tag: '36', note: 'CanSet() = true' },
      ],
      say: 'Passing &u gives ValueOf a pointer to the real struct. Calling Elem() follows that pointer, so CanSet() is true and SetInt(40) works.',
    },
  ];

  let at = $state(0);
  const now = $derived(modes[at]);
</script>

<div class="board">
  <div class="row" role="group" aria-label="Reflection call">
    {#each modes as m, i}
      <button type="button" class="mono" aria-pressed={at === i} onclick={() => (at = i)}>
        {m.name}
      </button>
    {/each}
  </div>

  <div class="diagram">
    <div class="box">
      <p class="label">{now.kind}</p>
      <div class="fields">
        {#each now.fields as f}
          <div class="field">
            <span class="paper mono">{f.name} ({f.type})</span>
            <span class="mono tag">{f.tag}</span>
            <span class="meta mono" class:can-set={now.addressable}>{f.note}</span>
          </div>
        {/each}
      </div>
    </div>
  </div>

  <p class="say" aria-live="polite">{now.say}</p>
</div>

<style>
  .diagram { display: grid; gap: 0.75rem; }
  .box { border: 1.5px solid var(--line); border-radius: var(--radius-s); padding: 1rem; display: grid; gap: 0.75rem; }
  .label { color: var(--soft); font-size: 0.95rem; }
  .fields { display: grid; gap: 0.5rem; }
  .field { display: flex; flex-wrap: wrap; gap: 0.6rem; align-items: center; }
  .paper { padding: 0.2rem 0.55rem; border-radius: 4px; font-size: 0.9rem; }
  .tag { color: var(--string); font-size: 0.9rem; }
  .meta { color: var(--soft); font-size: 0.85rem; }
  .meta.can-set { color: var(--good); }
</style>
