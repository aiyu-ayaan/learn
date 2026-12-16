<script lang="ts">
  const parts = [
    {
      id: 'system',
      label: 'System prompt',
      role: 'system (top-level)',
      sample: 'Answer in two short sentences. Use plain English.',
      note: 'Sent once at the top of the request. Sets rules and tone for every turn that follows.',
    },
    {
      id: 'user',
      label: 'User turn',
      role: 'role: "user"',
      sample: 'Why does the sky look blue during the day?',
      note: 'Your request, question, or input data inside the messages list. A conversation always starts with a user turn.',
    },
    {
      id: 'assistant',
      label: 'Assistant turn',
      role: 'role: "assistant"',
      sample: 'Sunlight scatters off air molecules in every direction. Blue light scatters more than red light, so we see blue overhead.',
      note: 'The model’s reply, stored in messages so the next user turn can build on it. User and assistant turns alternate.',
    },
  ];

  let active = $state(0);
</script>

<div class="board">
  <div class="row" role="group" aria-label="Parts of a prompt">
    {#each parts as part, i}
      <button type="button" aria-pressed={active === i} onclick={() => (active = i)}>
        {part.label}
      </button>
    {/each}
  </div>

  <div class="stack" aria-label="Messages API request structure">
    {#each parts as part, i}
      <div class="slot" class:selected={active === i}>
        <div class="slot-head">
          <span class="slot-title">{part.label}</span>
          <span class="slot-role mono">{part.role}</span>
        </div>
        <p class="slot-body mono">{part.sample}</p>
      </div>
    {/each}
  </div>

  <p class="say" aria-live="polite">{parts[active].note}</p>
</div>

<style>
  .stack {
    display: grid;
    gap: 0.65rem;
  }
  .slot {
    background: var(--panel);
    border: 1.5px solid var(--line);
    border-radius: var(--radius-s);
    padding: 0.75rem 0.9rem;
    display: grid;
    gap: 0.35rem;
  }
  .slot.selected {
    border-color: var(--ink);
    background: var(--raised);
  }
  .slot-head {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 0.4rem;
    align-items: baseline;
  }
  .slot-title {
    font-weight: 700;
    color: var(--ink);
    font-size: 0.95rem;
  }
  .slot-role {
    font-size: 0.8rem;
    color: var(--good);
  }
  .slot-body {
    margin: 0;
    font-size: 0.86rem;
    color: var(--soft);
    line-height: 1.5;
  }
</style>
