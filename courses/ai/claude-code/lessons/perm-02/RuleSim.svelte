<script lang="ts">
  // Order of rules: deny, then ask, then allow. The first match decides (permissions page).
  const rules = [
    { id: 'allow', kind: 'allow', text: 'Bash(git log *)', match: (c: string) => c.startsWith('git log ') },
    { id: 'ask', kind: 'ask', text: 'Bash(git *)', match: (c: string) => c.startsWith('git ') },
    { id: 'deny', kind: 'deny', text: 'Bash(git push *)', match: (c: string) => c.startsWith('git push ') },
  ];
  const cmds = ['git log --oneline', 'git status', 'git push origin main', 'npm test'];
  let on = $state<Record<string, boolean>>({ allow: true, ask: true, deny: true });
  let c = $state(0);
  const result = $derived.by(() => {
    const cmd = cmds[c];
    for (const kind of ['deny', 'ask', 'allow']) {
      const r = rules.find((x) => x.kind === kind && on[x.id] && x.match(cmd));
      if (r) return { out: kind === 'allow' ? 'runs without asking' : kind === 'ask' ? 'asks you first' : 'is blocked', by: r.text };
    }
    return { out: 'follows the permission mode: Manual asks you', by: 'no rule matched' };
  });
</script>
<div class="board">
  <p class="say">Switch rules on and off. Pick a command.</p>
  <div class="row" role="group" aria-label="Rules">
    {#each rules as r}<button type="button" aria-pressed={on[r.id]} onclick={() => (on[r.id] = !on[r.id])}>{r.kind}: {r.text}</button>{/each}
  </div>
  <div class="row" role="group" aria-label="Command">
    {#each cmds as m, n}<button type="button" aria-pressed={c === n} onclick={() => (c = n)}>{m}</button>{/each}
  </div>
  <p class="say" aria-live="polite"><code>{cmds[c]}</code> {result.out}. Decided by: {result.by}.</p>
</div>
