<script lang="ts">
  // MVS rules from https://go.dev/ref/mod#minimal-version-selection; v1+v2 build verified with go1.22.2.
  const mvsCases = [
    {
      name: 'App + A + B',
      reqs: [
        'App requires A v1.1.0 and B v1.2.0',
        'A v1.1.0 requires C v1.2.0',
        'B v1.2.0 requires C v1.4.0',
        'Upstream also has C v1.9.0 (unused)',
      ],
      selected: 'C v1.4.0',
      say: 'Minimal Version Selection picks the highest version explicitly required by any module in the build (v1.4.0), not the newest release upstream (v1.9.0).',
    },
    {
      name: 'App bumps C',
      reqs: [
        'App requires A v1.1.0, B v1.2.0, and C v1.5.0',
        'A v1.1.0 requires C v1.2.0',
        'B v1.2.0 requires C v1.4.0',
        'Upstream also has C v1.9.0 (unused)',
      ],
      selected: 'C v1.5.0',
      say: 'Adding an explicit requirement for C v1.5.0 in App raises the minimum to v1.5.0. Builds stay reproducible without unexpected jumps to v1.9.0.',
    },
    {
      name: 'v1 and v2 together',
      reqs: [
        'App requires example.com/lib v1.4.0',
        'App also requires example.com/lib/v2 v2.0.0',
        'Import paths differ: "example.com/lib" vs "example.com/lib/v2"',
      ],
      selected: 'Both v1.4.0 and v2.0.0',
      say: 'Because v2 has /v2 in its module and import path, Go treats it as a separate package. A single binary can use v1 and v2 at the same time.',
    },
  ];

  let at = $state(0);
  const now = $derived(mvsCases[at]);
</script>

<div class="board">
  <div class="row" role="group" aria-label="Dependency scenario">
    {#each mvsCases as c, i}
      <button type="button" aria-pressed={at === i} onclick={() => (at = i)}>{c.name}</button>
    {/each}
  </div>

  <div class="reqs">
    {#each now.reqs as r}
      <div class="req mono">{r}</div>
    {/each}
  </div>

  <div class="picked">
    <span class="label">Selected by Go:</span>
    <span class="paper badge mono">{now.selected}</span>
  </div>

  <p class="say" aria-live="polite">{now.say}</p>
</div>

<style>
  .reqs { display: grid; gap: 0.4rem; }
  .req { padding: 0.45rem 0.7rem; background: var(--panel); border: 1px solid var(--line); border-radius: var(--radius-s); font-size: 0.9rem; }
  .picked { display: flex; flex-wrap: wrap; align-items: center; gap: 0.6rem; }
  .label { color: var(--soft); }
  .badge { padding: 0.25rem 0.65rem; border-radius: 4px; }
</style>
