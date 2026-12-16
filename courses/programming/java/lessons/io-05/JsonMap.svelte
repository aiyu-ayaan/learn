<script lang="ts">
  const cases = [
    {
      name: 'Valid JSON',
      json: '{\n  "title": "Java 21 I/O",\n  "views": 1420,\n  "published": true\n}',
      result: 'Article[title=Java 21 I/O, views=1420, published=true]',
      ok: true,
      say: 'Each JSON key matches a record component: String title, int views, boolean published.',
    },
    {
      name: 'Wrong type',
      json: '{\n  "title": "Draft",\n  "views": "many",\n  "published": false\n}',
      result: 'java.lang.NumberFormatException: For input string: ""many""',
      ok: false,
      say: '"many" is a JSON string, not a number. Parsing it as int fails immediately instead of hiding bad data.',
    },
    {
      name: 'Missing field',
      json: '{\n  "title": "Draft",\n  "views": 10\n}',
      result: 'IllegalArgumentException: missing required field in: [title, views]',
      ok: false,
      say: 'published is absent. Checking required fields before constructing the record prevents silent null or false defaults.',
    },
    {
      name: 'Blank title',
      json: '{\n  "title": "   ",\n  "views": 0,\n  "published": true\n}',
      result: 'IllegalArgumentException: title is required',
      ok: false,
      say: 'The compact constructor of Article rejects blank titles even when the JSON syntax is valid.',
    },
  ] as const;

  let c = $state(0);
  const current = $derived(cases[c]);
</script>

<div class="board">
  <div class="row" role="group" aria-label="JSON input">
    {#each cases as item, i}
      <button type="button" aria-pressed={c === i} onclick={() => (c = i)}>
        {item.name}
      </button>
    {/each}
  </div>

  <pre>{current.json}</pre>

  <div class="res" aria-live="polite">
    <span class="label">Mapped record:</span>
    <span class="mono paper" class:err={!current.ok}>{current.result}</span>
  </div>

  <p class="say" aria-live="polite">{current.say}</p>
</div>

<style>
  .res {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.6rem;
  }
  .label {
    font-size: 0.85rem;
    color: var(--soft);
  }
  .paper {
    padding: 0.25rem 0.55rem;
    border-radius: 4px;
    background: #fff;
    color: #17181b;
    font-size: 0.86rem;
    word-break: break-word;
  }
  .paper.err {
    outline: 2px solid #e06c75;
  }
</style>
