<script lang="ts">
  interface Topic {
    name: string;
    broken: string;
    safe: string;
    say: string;
  }

  const topics: Topic[] = [
    {
      name: 'Passwords',
      broken: 'SHA-256("123456") -> same hash for every user\nAttacker looks up one hash and finds all matches',
      safe: 'PBKDF2WithHmacSHA256(password, randomSalt16, 65536)\nCompare with MessageDigest.isEqual(a, b)',
      say: 'A per-user random salt ensures two identical passwords hash differently, and PBKDF2 slows down brute-force guesses.',
    },
    {
      name: 'Sessions',
      broken: 'Cookie: session=user_42  (or new Random().nextLong())\nGuessable: attacker tries user_41, user_43',
      safe: '32 bytes from SecureRandom -> Base64 URL token (43 chars)\nStore token -> userId on the server',
      say: 'Session tokens must come from SecureRandom so no attacker can predict the next token.',
    },
    {
      name: 'SQL injection',
      broken: '"SELECT id FROM users WHERE name = \'" + input + "\'"\ninput = "ada\' OR \'1\'=\'1" -> alters the SQL structure',
      safe: 'PreparedStatement: "SELECT id FROM users WHERE name = ?"\nps.setString(1, input) -> input stays data, never SQL',
      say: 'Bind parameters with ? instead of concatenating strings so user input can never change the query.',
    },
  ];

  let at = $state(0);
  const current = $derived(topics[at]);
</script>

<div class="board">
  <div class="row" role="group" aria-label="Security topic">
    {#each topics as t, i}
      <button type="button" aria-pressed={at === i} onclick={() => (at = i)}>
        {t.name}
      </button>
    {/each}
  </div>

  <div class="compare">
    <div class="box">
      <span class="lbl">Broken</span>
      <pre class="mono">{current.broken}</pre>
    </div>
    <div class="box paper-box">
      <span class="lbl paper-lbl">Safe in Java</span>
      <pre class="mono">{current.safe}</pre>
    </div>
  </div>

  <p class="say" aria-live="polite">{current.say}</p>
</div>

<style>
  .compare {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 0.65rem;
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
  pre {
    margin: 0;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
    font-size: 0.88rem;
  }
  .paper-box {
    background: var(--paper);
    color: var(--paper-ink);
    border-color: transparent;
  }
  .paper-lbl {
    color: var(--paper-ink);
    opacity: 0.7;
  }
  @media (max-width: 640px) {
    .compare {
      grid-template-columns: 1fr;
    }
  }
</style>
