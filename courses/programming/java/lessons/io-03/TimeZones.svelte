<script lang="ts">
  const views = [
    {
      name: 'One Instant, four clocks',
      code: 'Instant now = Instant.parse("2026-03-29T00:30:00Z");',
      rows: [
        ['UTC', '2026-03-29T00:30:00Z'],
        ['Europe/Berlin', '2026-03-29T01:30+01:00[Europe/Berlin]'],
        ['America/New_York', '2026-03-28T20:30-04:00[America/New_York]'],
        ['Asia/Tokyo', '2026-03-29T09:30+09:00[Asia/Tokyo]'],
      ],
      say: 'An Instant is one point on the timeline. Calling atZone shows the local wall clock in each zone.',
    },
    {
      name: 'Spring-forward gap',
      code: 'ZonedDateTime.of(LocalDateTime.of(2026, 3, 29, 2, 30), ZoneId.of("Europe/Berlin"));',
      rows: [
        ['Requested local time', '2026-03-29T02:30'],
        ['Resolved ZonedDateTime', '2026-03-29T03:30+02:00[Europe/Berlin]'],
      ],
      say: 'On 2026-03-29 at 02:00, Berlin clocks jump to 03:00. 02:30 never existed, so Java moves it forward to 03:30.',
    },
    {
      name: 'Calendar date (LocalDate)',
      code: 'LocalDate.of(2026, 1, 31).plusMonths(1);',
      rows: [
        ['Start', '2026-01-31'],
        ['plusMonths(1)', '2026-02-28'],
      ],
      say: 'LocalDate has no time or zone. plusMonths(1) clamps to the last valid day of February.',
    },
  ] as const;

  let v = $state(0);
  const current = $derived(views[v]);
</script>

<div class="board">
  <div class="row" role="group" aria-label="Time example">
    {#each views as item, i}
      <button type="button" aria-pressed={v === i} onclick={() => (v = i)}>
        {item.name}
      </button>
    {/each}
  </div>

  <pre>{current.code}</pre>

  <div class="grid" aria-live="polite">
    {#each current.rows as [label, val]}
      <div class="item">
        <span class="label">{label}</span>
        <span class="mono paper">{val}</span>
      </div>
    {/each}
  </div>

  <p class="say" aria-live="polite">{current.say}</p>
</div>

<style>
  .grid {
    display: flex;
    flex-direction: column;
    gap: 0.4rem;
  }
  .item {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.6rem;
  }
  .label {
    min-width: 10rem;
    font-size: 0.85rem;
    color: var(--soft);
  }
  .paper {
    padding: 0.2rem 0.5rem;
    border-radius: 4px;
    background: #fff;
    color: #17181b;
    font-size: 0.86rem;
  }
</style>
