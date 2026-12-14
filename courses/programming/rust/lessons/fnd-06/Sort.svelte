<script lang="ts">
  type Time = 'compile' | 'run';
  const facts: { text: string; when: Time; why: string }[] = [
    { text: 'The type of every variable', when: 'compile', why: 'Rust has to know all types before it can make machine code.' },
    { text: 'The name a person types', when: 'run', why: 'The person is not there when you compile.' },
    { text: 'That an i32 takes 4 bytes', when: 'compile', why: 'The size is part of the type.' },
    { text: 'If a file can be opened', when: 'run', why: 'The file may be deleted one second before the program asks for it.' },
    { text: 'A missing semicolon', when: 'compile', why: 'The text cannot be translated, so there is no program to run.' },
    { text: 'How long a String is', when: 'run', why: 'The text can come from anywhere, so the length is stored with it.' },
  ];
  const names = { compile: 'Compile time', run: 'Run time' };
  let picked = $state<(Time | undefined)[]>(facts.map(() => undefined));
  let last = $state<number>();
  const right = $derived(facts.filter((f, i) => picked[i] === f.when).length);
</script>
<div class="board">
  <ul>
    {#each facts as fact, i}
      <li>
        <span>{fact.text}</span>
        <span class="row">
          {#each ['compile', 'run'] as const as time}
            <button type="button" aria-pressed={picked[i] === time} onclick={() => { picked[i] = time; last = i; }}>{names[time]}</button>
          {/each}
        </span>
      </li>
    {/each}
  </ul>
  <p class="say" aria-live="polite">
    {#if last === undefined}When is each fact known? Choose for all six.
    {:else}<b>{picked[last] === facts[last].when ? 'Yes.' : `No, at ${names[facts[last].when].toLowerCase()}.`}</b> {facts[last].why} {right} of 6 correct.{/if}
  </p>
</div>
<style>
  ul { list-style: none; margin: 0; padding: 0; }
  li { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 0.5rem 1.5rem; padding: 0.7rem 0; border-bottom: 1px solid var(--line); margin: 0 !important; }
</style>
