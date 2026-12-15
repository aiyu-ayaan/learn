<script lang="ts">
  // Results from real runs with rustc 1.100.1 (edition 2024).
  type ArmStatus = 'match' | 'skip' | 'unreached';

  interface ArmTrace {
    pattern: string;
    body: string;
    status: ArmStatus;
    why: string;
  }

  interface CallCase {
    label: string;
    tokens: string[];
    defaultArms: ArmTrace[];
    defaultExpanded: string;
    defaultOutput: string;
    defaultIsErr?: boolean;
    defaultSay: string;
    swappedArms: ArmTrace[];
    swappedExpanded: string;
    swappedOutput: string;
    swappedIsErr?: boolean;
    swappedSay: string;
  }

  const cases: CallCase[] = [
    {
      label: 'tag!(0)',
      tokens: ['0'],
      defaultArms: [
        { pattern: '(0)', body: 'String::from("exact zero")', status: 'match', why: 'Single literal token 0 matches (0) exactly.' },
        { pattern: '(pair $a:expr, $b:expr)', body: 'format!("pair ({}, {})", $a, $b)', status: 'unreached', why: 'Not tried because arm 1 already matched.' },
        { pattern: '($x:expr)', body: 'format!("expr ({})", $x)', status: 'unreached', why: 'Not tried because arm 1 already matched.' },
      ],
      defaultExpanded: 'String::from("exact zero")',
      defaultOutput: 'exact zero',
      defaultSay: 'Arm 1 matches the exact literal token 0 and wins before Rust ever reaches ($x:expr).',
      swappedArms: [
        { pattern: '($x:expr)', body: 'format!("expr ({})", $x)', status: 'match', why: '0 is a valid expression, so the first arm catches it immediately.' },
        { pattern: '(0)', body: 'String::from("exact zero")', status: 'unreached', why: 'Unreachable for 0 because ($x:expr) came first.' },
        { pattern: '(pair $a:expr, $b:expr)', body: 'format!("pair ({}, {})", $a, $b)', status: 'unreached', why: 'Not tried.' },
      ],
      swappedExpanded: 'format!("expr ({})", 0)',
      swappedOutput: 'expr (0)',
      swappedSay: 'With ($x:expr) first, tag!(0) never reaches (0). macro_rules! always picks the first matching arm, not the most specific one.',
    },
    {
      label: 'tag!(1 - 1)',
      tokens: ['1', '-', '1'],
      defaultArms: [
        { pattern: '(0)', body: 'String::from("exact zero")', status: 'skip', why: 'First token is 1, not 0. Macros never evaluate 1 - 1.' },
        { pattern: '(pair $a:expr, $b:expr)', body: 'format!("pair ({}, {})", $a, $b)', status: 'skip', why: 'First token is 1, not the literal token pair.' },
        { pattern: '($x:expr)', body: 'format!("expr ({})", $x)', status: 'match', why: '1 - 1 parses as one expression, binding $x to 1 - 1.' },
      ],
      defaultExpanded: 'format!("expr ({})", 1 - 1)',
      defaultOutput: 'expr (0)',
      defaultSay: 'At run time 1 - 1 is 0, yet arm 1 does not match. The matcher sees three tokens (1, -, 1), not the token 0.',
      swappedArms: [
        { pattern: '($x:expr)', body: 'format!("expr ({})", $x)', status: 'match', why: '1 - 1 parses as one expression, binding $x to 1 - 1.' },
        { pattern: '(0)', body: 'String::from("exact zero")', status: 'unreached', why: 'Not tried.' },
        { pattern: '(pair $a:expr, $b:expr)', body: 'format!("pair ({}, {})", $a, $b)', status: 'unreached', why: 'Not tried.' },
      ],
      swappedExpanded: 'format!("expr ({})", 1 - 1)',
      swappedOutput: 'expr (0)',
      swappedSay: 'In either order, 1 - 1 matches ($x:expr) and evaluates to 0 at run time.',
    },
    {
      label: 'tag!(zero)',
      tokens: ['zero'],
      defaultArms: [
        { pattern: '(0)', body: 'String::from("exact zero")', status: 'skip', why: 'The token zero is an identifier, not the literal 0.' },
        { pattern: '(pair $a:expr, $b:expr)', body: 'format!("pair ({}, {})", $a, $b)', status: 'skip', why: 'Identifier zero does not match literal token pair.' },
        { pattern: '($x:expr)', body: 'format!("expr ({})", $x)', status: 'match', why: 'An identifier is a valid expression, so $x binds to zero.' },
      ],
      defaultExpanded: 'format!("expr ({})", zero)',
      defaultOutput: 'expr (0)',
      defaultSay: 'Even when let zero = 0;, the matcher sees only the token zero, not its runtime value.',
      swappedArms: [
        { pattern: '($x:expr)', body: 'format!("expr ({})", $x)', status: 'match', why: 'An identifier is a valid expression, so $x binds to zero.' },
        { pattern: '(0)', body: 'String::from("exact zero")', status: 'unreached', why: 'Not tried.' },
        { pattern: '(pair $a:expr, $b:expr)', body: 'format!("pair ({}, {})", $a, $b)', status: 'unreached', why: 'Not tried.' },
      ],
      swappedExpanded: 'format!("expr ({})", zero)',
      swappedOutput: 'expr (0)',
      swappedSay: '($x:expr) matches the variable name zero and expands to format!("expr ({})", zero).',
    },
    {
      label: 'tag!(pair 3, 4)',
      tokens: ['pair', '3', ',', '4'],
      defaultArms: [
        { pattern: '(0)', body: 'String::from("exact zero")', status: 'skip', why: 'First token is pair, not 0.' },
        { pattern: '(pair $a:expr, $b:expr)', body: 'format!("pair ({}, {})", $a, $b)', status: 'match', why: 'Matches literal token pair, $a = 3, comma, and $b = 4.' },
        { pattern: '($x:expr)', body: 'format!("expr ({})", $x)', status: 'unreached', why: 'Not tried because arm 2 matched.' },
      ],
      defaultExpanded: 'format!("pair ({}, {})", 3, 4)',
      defaultOutput: 'pair (3, 4)',
      defaultSay: 'Literal keywords like pair can act as tags in a matcher. Rust matches pair verbatim, then binds $a and $b.',
      swappedArms: [
        { pattern: '($x:expr)', body: 'format!("expr ({})", $x)', status: 'skip', why: 'pair 3, 4 is not a single Rust expression, so arm 1 fails and rustc tries the next arm.' },
        { pattern: '(0)', body: 'String::from("exact zero")', status: 'skip', why: 'First token is pair, not 0.' },
        { pattern: '(pair $a:expr, $b:expr)', body: 'format!("pair ({}, {})", $a, $b)', status: 'match', why: 'Matches literal token pair, $a = 3, comma, and $b = 4.' },
      ],
      swappedExpanded: 'format!("pair ({}, {})", 3, 4)',
      swappedOutput: 'pair (3, 4)',
      swappedSay: 'pair 3, 4 is not a valid single expression, so ($x:expr) does not match and rustc falls through to the pair arm.',
    },
    {
      label: 'tag!(0, 1)',
      tokens: ['0', ',', '1'],
      defaultArms: [
        { pattern: '(0)', body: 'String::from("exact zero")', status: 'skip', why: 'Matches 0, then hits unexpected token , instead of end of input.' },
        { pattern: '(pair $a:expr, $b:expr)', body: 'format!("pair ({}, {})", $a, $b)', status: 'skip', why: 'First token is 0, not pair.' },
        { pattern: '($x:expr)', body: 'format!("expr ({})", $x)', status: 'skip', why: 'Matches 0 as $x, then hits unexpected token ,.' },
      ],
      defaultExpanded: '(expansion fails — no arm matched)',
      defaultOutput: 'error: no rules expected `,`\n --> main.rs:8:26\n  |\n8 |     println!("{}", tag!(0, 1));\n  |                          ^ no rules expected this token in macro call',
      defaultIsErr: true,
      defaultSay: 'Every arm must consume all tokens inside the macro call. When no arm matches the comma, rustc stops with an error.',
      swappedArms: [
        { pattern: '($x:expr)', body: 'format!("expr ({})", $x)', status: 'skip', why: 'Matches 0 as $x, then hits unexpected token ,.' },
        { pattern: '(0)', body: 'String::from("exact zero")', status: 'skip', why: 'Matches 0, then hits unexpected token ,.' },
        { pattern: '(pair $a:expr, $b:expr)', body: 'format!("pair ({}, {})", $a, $b)', status: 'skip', why: 'First token is 0, not pair.' },
      ],
      swappedExpanded: '(expansion fails — no arm matched)',
      swappedOutput: 'error: no rules expected `,`\n --> main.rs:8:26\n  |\n8 |     println!("{}", tag!(0, 1));\n  |                          ^ no rules expected this token in macro call',
      swappedIsErr: true,
      swappedSay: 'Reordering arms does not help when no arm accepts two comma-separated expressions.',
    },
  ];

  let at = $state(0);
  let order = $state<'default' | 'swapped'>('default');

  const now = $derived(cases[at]);
  const arms = $derived(order === 'default' ? now.defaultArms : now.swappedArms);
  const expanded = $derived(order === 'default' ? now.defaultExpanded : now.swappedExpanded);
  const output = $derived(order === 'default' ? now.defaultOutput : now.swappedOutput);
  const isErr = $derived(order === 'default' ? !!now.defaultIsErr : !!now.swappedIsErr);
  const say = $derived(order === 'default' ? now.defaultSay : now.swappedSay);

  const badgeText: Record<ArmStatus, string> = {
    match: 'MATCH',
    skip: 'SKIP',
    unreached: 'NOT TRIED',
  };
</script>

<div class="board">
  <p>Choose a call and arm order to watch how <span class="mono">macro_rules!</span> tries matchers top to bottom.</p>
  <div class="row" role="group" aria-label="Macro call">
    {#each cases as c, i}
      <button type="button" class="mono" aria-pressed={at === i} onclick={() => (at = i)}>{c.label}</button>
    {/each}
  </div>

  <div class="row" role="group" aria-label="Arm order">
    <button type="button" aria-pressed={order === 'default'} onclick={() => (order = 'default')}>
      Specific (0) first
    </button>
    <button type="button" aria-pressed={order === 'swapped'} onclick={() => (order = 'swapped')}>
      General ($x:expr) first
    </button>
  </div>

  <div class="tokens-row">
    <span class="tag">Input tokens:</span>
    {#each now.tokens as tok}
      <span class="tok mono">{tok}</span>
    {/each}
  </div>

  <ol class="arms" aria-live="polite">
    {#each arms as arm, i}
      <li class="arm {arm.status}">
        <div class="arm-head">
          <span class="mono">{i + 1}. {arm.pattern} =&gt; &#123; {arm.body} &#125;;</span>
          <span class="badge mono">{badgeText[arm.status]}</span>
        </div>
        <span class="why">{arm.why}</span>
      </li>
    {/each}
  </ol>

  <div class="out-grid" aria-live="polite">
    <div class="pane">
      <span class="tag">Transcribed code</span>
      <pre>{expanded}</pre>
    </div>
    <div class="pane" class:err-pane={isErr}>
      <span class="tag">{isErr ? 'Compiler error' : 'Program output'}</span>
      <pre>{output}</pre>
    </div>
  </div>

  <p class="say" aria-live="polite">{say}</p>
</div>

<style>
  .tokens-row {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
    align-items: center;
  }
  .tag {
    font-size: 0.85rem;
    color: var(--soft);
  }
  .tok {
    background: var(--raised);
    border: 1px solid var(--line);
    border-radius: 4px;
    padding: 0.15rem 0.5rem;
    font-size: 0.9rem;
  }
  .arms {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 0.5rem;
  }
  .arm {
    margin: 0 !important;
    background: var(--panel);
    border: 1.5px solid var(--line);
    border-radius: var(--radius-s);
    padding: 0.65rem 0.8rem;
    display: grid;
    gap: 0.3rem;
    min-width: 0;
  }
  .arm.match {
    border-color: var(--good);
  }
  .arm.unreached {
    opacity: 0.6;
  }
  .arm-head {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 0.4rem;
    align-items: baseline;
    font-size: 0.9rem;
  }
  .badge {
    font-size: 0.78rem;
    padding: 0.1rem 0.45rem;
    border-radius: 4px;
    border: 1px solid var(--line);
    color: var(--soft);
  }
  .arm.match .badge {
    border-color: var(--good);
    color: var(--good);
  }
  .why {
    font-size: 0.9rem;
    color: var(--soft);
  }
  .out-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(13rem, 1fr));
    gap: 0.65rem;
  }
  .pane {
    background: var(--panel);
    border: 1px solid var(--line);
    border-radius: var(--radius-s);
    padding: 0.65rem 0.8rem;
    display: grid;
    gap: 0.3rem;
    min-width: 0;
  }
  .err-pane {
    border-color: var(--mut);
  }
  pre {
    font-size: 0.9rem;
    line-height: 1.5;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
  }
</style>
