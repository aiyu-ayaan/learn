<script lang="ts">
  const cases = [
    {
      label: 'Empty ""',
      value: '',
      valid: false,
      msg: 'Please fill out this field.',
    },
    {
      label: '"bad"',
      value: 'bad',
      valid: false,
      msg: "Please include an '@' in the email address. 'bad' is missing an '@'.",
    },
    {
      label: '"ada@example.com"',
      value: 'ada@example.com',
      valid: true,
      msg: '',
    },
  ];

  let at = $state(1);
  let prevent = $state(true);

  const cur = $derived(cases[at]);
  const say = $derived.by(() => {
    if (!cur.valid) {
      return 'checkValidity() is false, so the browser blocks form submission and fills validationMessage.';
    }
    if (prevent) {
      return 'Valid! e.preventDefault() stops the page reload so JavaScript can read FormData.';
    }
    return 'Without e.preventDefault(), a valid submit sends the form and reloads the page.';
  });
</script>

<div class="board">
  <div class="row">
    {#each cases as c, i}
      <button type="button" class="mono" aria-pressed={at === i} onclick={() => (at = i)}>
        {c.label}
      </button>
    {/each}
    <button type="button" aria-pressed={prevent} onclick={() => (prevent = !prevent)}>
      e.preventDefault(): {prevent ? 'on' : 'off'}
    </button>
  </div>

  <div class="box mono">
    <p>&lt;input name="email" type="email" required value="{cur.value}"&gt;</p>
    <p class="row-line"><span>input.checkValidity()</span><strong>{String(cur.valid)}</strong></p>
    <p class="row-line"><span>input.validationMessage</span><strong>{cur.msg || '""'}</strong></p>
    <p class="row-line">
      <span>On submit</span>
      <strong>{!cur.valid ? 'Blocked by browser' : prevent ? `FormData.get('email') === "${cur.value}"` : 'Page reloads'}</strong>
    </p>
  </div>

  <p class="say" aria-live="polite">{say}</p>
</div>

<style>
  .box {
    border: 1.5px solid var(--line);
    border-radius: var(--radius-s);
    padding: 0.75rem 0.9rem;
    background: var(--panel);
    display: grid;
    gap: 0.5rem;
    font-size: 0.92rem;
  }
  .row-line {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 0.5rem;
    border-top: 1px solid var(--line);
    padding-top: 0.45rem;
  }
  .row-line span { color: var(--soft); }
</style>
