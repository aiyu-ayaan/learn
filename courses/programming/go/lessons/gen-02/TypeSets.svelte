<script lang="ts">
  // Results from real runs with go1.22.2 linux/amd64.
  const types = [
    { id: 'int', label: 'int', desc: 'Built-in signed integer' },
    { id: 'uid', label: 'UserID (type UserID int)', desc: 'Defined type with underlying int' },
    { id: 'str', label: 'string', desc: 'Ordered and comparable' },
    { id: 'slice', label: '[]int', desc: 'Slice: not comparable with ==' },
  ] as const;

  const constraints = [
    { id: 'any', label: 'any', ops: 'copy, assign, return' },
    { id: 'comp', label: 'comparable', ops: '== and !=' },
    { id: 'ord', label: 'cmp.Ordered', ops: '<, <=, >, >=' },
    { id: 'strict', label: 'int | int64', ops: 'exact int or int64 only' },
    { id: 'tilde', label: '~int | ~int64', ops: 'underlying int or int64' },
  ] as const;

  type TypeId = (typeof types)[number]['id'];
  type ConstraintId = (typeof constraints)[number]['id'];

  const table: Record<ConstraintId, Record<TypeId, { ok: boolean; why: string }>> = {
    any: {
      int: { ok: true, why: 'Every type satisfies any.' },
      uid: { ok: true, why: 'Every type satisfies any.' },
      str: { ok: true, why: 'Every type satisfies any.' },
      slice: { ok: true, why: 'Every type satisfies any, though == and < are not allowed.' },
    },
    comp: {
      int: { ok: true, why: 'int supports == and !=.' },
      uid: { ok: true, why: 'UserID has underlying int, so it supports == and !=.' },
      str: { ok: true, why: 'string supports == and !=.' },
      slice: { ok: false, why: '[]int does not support ==, so it does not satisfy comparable.' },
    },
    ord: {
      int: { ok: true, why: 'int is in cmp.Ordered (~int is included).' },
      uid: { ok: true, why: 'cmp.Ordered uses ~int, so UserID satisfies it.' },
      str: { ok: true, why: 'cmp.Ordered includes ~string.' },
      slice: { ok: false, why: 'Slices have no < or > order.' },
    },
    strict: {
      int: { ok: true, why: 'int matches int exactly.' },
      uid: { ok: false, why: 'UserID is a distinct type, not int. Without ~, defined types are rejected.' },
      str: { ok: false, why: 'string is not int or int64.' },
      slice: { ok: false, why: '[]int is not int or int64.' },
    },
    tilde: {
      int: { ok: true, why: 'int has underlying type int.' },
      uid: { ok: true, why: '~int matches any type whose underlying type is int, including UserID.' },
      str: { ok: false, why: 'string does not have underlying type int or int64.' },
      slice: { ok: false, why: '[]int does not have underlying type int or int64.' },
    },
  };

  let typeIdx = $state(1);
  let conIdx = $state(3);

  const typ = $derived(types[typeIdx]);
  const con = $derived(constraints[conIdx]);
  const cell = $derived(table[con.id][typ.id]);
</script>

<div class="board">
  <div class="row" role="group" aria-label="Type argument">
    {#each types as t, i}
      <button type="button" class="mono" aria-pressed={typeIdx === i} onclick={() => (typeIdx = i)}>{t.label}</button>
    {/each}
  </div>
  <div class="row" role="group" aria-label="Constraint">
    {#each constraints as c, i}
      <button type="button" class="mono" aria-pressed={conIdx === i} onclick={() => (conIdx = i)}>{c.label}</button>
    {/each}
  </div>

  <div class="paper card" aria-live="polite">
    <p class="mono status">{cell.ok ? '✓ Satisfies' : '✕ Rejected'}</p>
    <p class="mono sig">{typ.label} → {con.label} <span class="ops">({con.ops})</span></p>
  </div>

  <p class="say" aria-live="polite">{cell.why}</p>
</div>

<style>
  .card { padding: 0.75rem 0.9rem; display: flex; flex-direction: column; gap: 0.35rem; }
  .status { font-weight: 700; font-size: 1.05rem; }
  .sig { font-size: 0.95rem; }
  .ops { opacity: 0.7; }
</style>
