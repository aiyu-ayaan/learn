<script lang="ts">
  // Interactive Go time layout builder for 2026-03-15 14:05:09 UTC / UTC+2.
  let dateFmt = $state<'2006-01-02' | 'Jan 2, 2006' | '02/01/2006'>('2006-01-02');
  let timeFmt = $state<'15:04:05' | '3:04 PM'>('15:04:05');
  let zone = $state<'UTC' | 'UTC+2'>('UTC');

  const layout = $derived(`${dateFmt} ${timeFmt} ${zone === 'UTC' ? 'MST' : '-0700'}`);

  const formatted = $derived.by(() => {
    const hour24 = zone === 'UTC' ? 14 : 16;
    const datePart =
      dateFmt === '2006-01-02'
        ? '2026-03-15'
        : dateFmt === 'Jan 2, 2006'
          ? 'Mar 15, 2026'
          : '15/03/2026';
    const timePart =
      timeFmt === '15:04:05'
        ? `${String(hour24).padStart(2, '0')}:05:09`
        : `${hour24 - 12}:05 PM`;
    const zonePart = zone === 'UTC' ? 'UTC' : '+0200';
    return `${datePart} ${timePart} ${zonePart}`;
  });

  const say = $derived(
    zone === 'UTC'
      ? 'Reference time is Mon Jan 2 15:04:05 MST 2006 (1 2 3 4 5 6 7). Changing the layout changes how 2026-03-15 14:05:09 UTC is formatted.'
      : 't.In(plus2) shifts the display from 14:05 UTC to 16:05 +0200, representing the exact same instant.'
  );
</script>

<div class="board">
  <div class="row" role="group" aria-label="Date layout">
    <button type="button" class="mono" aria-pressed={dateFmt === '2006-01-02'} onclick={() => (dateFmt = '2006-01-02')}>2006-01-02</button>
    <button type="button" class="mono" aria-pressed={dateFmt === 'Jan 2, 2006'} onclick={() => (dateFmt = 'Jan 2, 2006')}>Jan 2, 2006</button>
    <button type="button" class="mono" aria-pressed={dateFmt === '02/01/2006'} onclick={() => (dateFmt = '02/01/2006')}>02/01/2006</button>
  </div>

  <div class="row" role="group" aria-label="Time and zone">
    <button type="button" class="mono" aria-pressed={timeFmt === '15:04:05'} onclick={() => (timeFmt = '15:04:05')}>15:04:05</button>
    <button type="button" class="mono" aria-pressed={timeFmt === '3:04 PM'} onclick={() => (timeFmt = '3:04 PM')}>3:04 PM</button>
    <button type="button" aria-pressed={zone === 'UTC'} onclick={() => (zone = 'UTC')}>UTC</button>
    <button type="button" aria-pressed={zone === 'UTC+2'} onclick={() => (zone = 'UTC+2')}>UTC+2</button>
  </div>

  <div class="grid">
    <div>
      <p class="label">Layout string</p>
      <pre class="mono box">{layout}</pre>
    </div>
    <div>
      <p class="label">t.Format(layout)</p>
      <pre class="mono box paper">{formatted}</pre>
    </div>
  </div>

  <p class="say" aria-live="polite">{say}</p>
</div>

<style>
  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr));
    gap: 0.75rem;
  }
  .label {
    color: var(--soft);
    font-size: 0.9rem;
    margin-bottom: 0.35rem;
  }
  .box {
    padding: 0.6rem 0.75rem;
    border: 1.5px solid var(--line);
    border-radius: var(--radius-s);
  }
</style>
