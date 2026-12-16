<script lang="ts">
  interface Step {
    label: string;
    req: string;
    res: string;
    outcome: string;
    say: string;
  }

  const steps: Step[] = [
    {
      label: '200 OK',
      req: 'GET /ok\nAccept: application/json',
      res: '200 OK\nContent-Type: application/json\n{"status": "ok"}',
      outcome: 'urlopen() returns a response object; read() gives bytes.',
      say: 'A 2xx status succeeds. Decode the bytes with .decode("utf-8") and parse JSON if needed.',
    },
    {
      label: '404 Not Found',
      req: 'GET /missing\nAccept: application/json',
      res: '404 Not Found',
      outcome: 'urlopen() raises HTTPError (e.code == 404).',
      say: 'urllib treats 4xx and 5xx responses as HTTPError exceptions instead of returning normally.',
    },
    {
      label: 'Timeout',
      req: 'GET /slow\ntimeout=0.1',
      res: '(no response within 0.1s)',
      outcome: 'urlopen() raises TimeoutError (or URLError).',
      say: 'Always pass timeout= so a hung server cannot freeze your program forever.',
    },
  ];

  let at = $state(0);
  const current = $derived(steps[at]);
</script>

<div class="board">
  <div class="row">
    {#each steps as s, i}
      <button type="button" class="mono" aria-pressed={at === i} onclick={() => (at = i)}>
        {s.label}
      </button>
    {/each}
  </div>

  <div class="flow">
    <div class="box">
      <span class="lbl">Client Request</span>
      <pre class="mono">{current.req}</pre>
    </div>
    <div class="arrow" aria-hidden="true">→</div>
    <div class="box">
      <span class="lbl">Server Response</span>
      <pre class="mono">{current.res}</pre>
    </div>
  </div>

  <div class="paper-card">
    <span class="paper-lbl">In Python</span>
    <p class="mono">{current.outcome}</p>
  </div>

  <p class="say" aria-live="polite">{current.say}</p>
</div>

<style>
  .flow {
    display: grid;
    grid-template-columns: 1fr auto 1fr;
    gap: 0.65rem;
    align-items: center;
  }
  .box {
    border: 1.5px solid var(--line);
    border-radius: 6px;
    padding: 0.65rem 0.8rem;
  }
  .lbl {
    display: block;
    font-size: 0.8rem;
    color: var(--soft);
    margin-bottom: 0.25rem;
  }
  .arrow {
    font-size: 1.2rem;
    color: var(--soft);
  }
  pre {
    margin: 0;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
  }
  .paper-card {
    background: var(--paper);
    color: var(--paper-ink);
    border-radius: 6px;
    padding: 0.65rem 0.8rem;
  }
  .paper-lbl {
    display: block;
    font-size: 0.8rem;
    opacity: 0.75;
    margin-bottom: 0.2rem;
  }
  .paper-card p {
    margin: 0;
    font-weight: 700;
  }
  @media (max-width: 520px) {
    .flow {
      grid-template-columns: 1fr;
    }
    .arrow {
      text-align: center;
    }
  }
</style>
