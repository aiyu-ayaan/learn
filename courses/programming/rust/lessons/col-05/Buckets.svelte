<script lang="ts">
  // A toy: the hash is the sum of the letters, and each group holds a list. Real maps use a better hash and another layout.
  const GROUPS = 4;
  const stock: [string, number][] = [['tea', 3], ['milk', 2], ['salt', 7], ['rice', 4], ['jam', 1]];
  const hash = (key: string) => [...key].reduce((sum, c) => sum + c.charCodeAt(0), 0);
  let entries = $state<[string, number][]>([['tea', 3]]);
  let key = $state('tea');
  let say = $state('tea is stored with the value 3. Choose a key, then insert it or look it up.');
  let looked = $state<string[]>([]);
  const group = $derived(hash(key) % GROUPS);
  const inGroup = (g: number) => entries.filter(([k]) => hash(k) % GROUPS === g);
  function choose(k: string) { key = k; looked = []; say = `The hash of ${k} is ${hash(k)}. Divided by ${GROUPS}, the rest is ${hash(k) % GROUPS}. So only group ${hash(k) % GROUPS} matters.`; }
  function insert() {
    looked = [];
    const old = entries.find(([k]) => k === key);
    if (old) { const before = old[1]; old[1] = before + 1; say = `${key} was there. Its value changes to ${before + 1}, and insert gives back Some(${before}).`; }
    else { entries.push([key, stock.find(([k]) => k === key)![1]]); say = `${key} is new. It goes into group ${group}, and insert gives back None.`; }
  }
  function get() {
    const there = inGroup(group).map(([k]) => k);
    const at = there.indexOf(key);
    looked = at < 0 ? there : there.slice(0, at + 1);
    say = `Keys compared: ${looked.length} of ${entries.length}. ` + (at < 0 ? `${key} is not in group ${group}, so it is nowhere. The result is None.` : `Found. The result is Some(&${entries.find(([k]) => k === key)![1]}).`);
  }
  function remove() {
    looked = [];
    const old = entries.find(([k]) => k === key);
    entries = entries.filter(([k]) => k !== key);
    say = old ? `${key} is gone, and remove gives back Some(${old[1]}).` : `${key} was not there. remove gives back None.`;
  }
</script>
<div class="board">
  <p>Choose a key.</p>
  <div class="row">{#each stock as [k]}<button type="button" class="mono" aria-pressed={key === k} onclick={() => choose(k)}>{k}</button>{/each}</div>
  <div class="row"><button type="button" class="mono" onclick={insert}>insert</button><button type="button" class="mono" onclick={get}>get</button><button type="button" class="mono" onclick={remove}>remove</button></div>
  <p class="mono">hash("{key}") = {hash(key)} &ensp; {hash(key)} % {GROUPS} = <b>{group}</b></p>
  <ol>{#each { length: GROUPS } as _, g}<li class:now={g === group}><span>Group {g}</span><div>{#each inGroup(g) as [k, v] (k)}<span class="paper" class:looked={looked.includes(k)}>{k}: {v}</span>{:else}<i>empty</i>{/each}</div></li>{/each}</ol>
  <p class="say" aria-live="polite">{say}</p>
</div>
<style>
  ol { list-style: none; margin: 0; padding: 0; display: grid; gap: 4px; }
  li { display: grid; grid-template-columns: 5rem 1fr; align-items: center; gap: 0.8rem; min-height: 3.4rem; padding: 0.4rem 0.7rem; margin: 0 !important; border-left: 4px solid var(--line); color: var(--soft); }
  .now { border-left-color: var(--good); background: var(--raised); color: var(--ink); }
  li div { display: flex; flex-wrap: wrap; gap: 0.4rem; } .paper { padding: 0.3rem 0.6rem; }
  .looked { box-shadow: 0 0 0 3px var(--good); } i { font-style: normal; color: var(--soft); }
</style>
