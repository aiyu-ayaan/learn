<script lang="ts">
  const cases = [
    {
      label: '200 OK + JSON',
      outcome: 'fetch() resolves -> res.ok is true (200) -> res.json() resolves',
      result: "{ name: 'Ada' }",
      say: 'A 2xx response sets res.ok to true. Call await res.json() to parse the body.',
    },
    {
      label: '404 Not Found',
      outcome: 'fetch() resolves -> res.ok is false (404)',
      result: '404 ok: false status: 404',
      say: 'HTTP errors like 404 or 500 do NOT reject fetch(). Always check if (!res.ok) yourself.',
    },
    {
      label: 'Non-JSON body',
      outcome: 'fetch() resolves (200) -> res.json() rejects',
      result: 'SyntaxError: Unexpected token \'p\', "plain text" is not valid JSON',
      say: 'If the server sends plain text or an HTML error page, res.json() throws a SyntaxError.',
    },
    {
      label: 'Network failure',
      outcome: 'fetch() rejects',
      result: 'TypeError: fetch failed',
      say: 'fetch() only rejects when the network itself fails, DNS fails, or the request is aborted.',
    },
  ];

  let at = $state(1);
  const cur = $derived(cases[at]);
</script>

<div class="board">
  <div class="row">
    {#each cases as c, i}
      <button type="button" class="mono" aria-pressed={at === i} onclick={() => (at = i)}>
        {c.label}
      </button>
    {/each}
  </div>

  <div class="flow">
    <div class="box mono">
      <span class="lbl">Path</span>
      <p>{cur.outcome}</p>
    </div>
    <div class="box mono">
      <span class="lbl">Result</span>
      <p>{cur.result}</p>
    </div>
  </div>

  <p class="say" aria-live="polite">{cur.say}</p>
</div>

<style>
  .flow {
    display: grid;
    gap: 0.75rem;
  }
  .box {
    border: 1.5px solid var(--line);
    border-radius: var(--radius-s);
    padding: 0.75rem;
    background: var(--panel);
    font-size: 0.92rem;
    overflow-wrap: anywhere;
  }
  .lbl {
    display: block;
    font-size: 0.8rem;
    color: var(--soft);
    margin-bottom: 0.25rem;
    font-family: var(--text);
  }
</style>
