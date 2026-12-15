<script lang="ts">
  // Results from real runs with rustc 1.100.1 (edition 2024).
  interface Step {
    call: string;
    arm: string;
    matched: string;
    rest: string;
    result: string;
    note: string;
  }

  interface TraceExample {
    label: string;
    output: string;
    steps: Step[];
  }

  const traces: TraceExample[] = [
    {
      label: 'calc!(2, add 3, mul 4)',
      output: '20',
      steps: [
        {
          call: 'calc!(2, add 3, mul 4)',
          arm: '($start:expr $(, $($rest:tt)*)?)',
          matched: '$start = 2',
          rest: 'add 3, mul 4',
          result: 'calc!(@acc 2, add 3, mul 4)',
          note: 'Entry arm captures the starting expression 2 and forwards the remaining tokens to the internal @acc rule.',
        },
        {
          call: 'calc!(@acc 2, add 3, mul 4)',
          arm: '(@acc $total:expr, add $n:expr $(, $($rest:tt)*)?)',
          matched: '$total = 2, add, $n = 3',
          rest: 'mul 4',
          result: 'calc!(@acc 2 + 3, mul 4)',
          note: 'The add arm munches add 3 off the front, builds 2 + 3 as the new accumulator, and recurses with mul 4.',
        },
        {
          call: 'calc!(@acc 2 + 3, mul 4)',
          arm: '(@acc $total:expr, mul $n:expr $(, $($rest:tt)*)?)',
          matched: '$total = (2 + 3), mul, $n = 4',
          rest: '(empty)',
          result: 'calc!(@acc (2 + 3) * 4)',
          note: '$total:expr captures 2 + 3 as a grouped expression node, so $total * $n becomes (2 + 3) * 4, not 2 + (3 * 4).',
        },
        {
          call: 'calc!(@acc (2 + 3) * 4)',
          arm: '(@acc $total:expr)',
          matched: '$total = (2 + 3) * 4',
          rest: '(done)',
          result: '(2 + 3) * 4  // evaluates to 20',
          note: 'Base case: no remaining tokens, so recursion stops and returns the final expression. Printing it outputs 20.',
        },
      ],
    },
    {
      label: 'min_val!(9, 4, 7, 2)',
      output: '2',
      steps: [
        {
          call: 'min_val!(9, 4, 7, 2)',
          arm: '($x:expr, $($rest:expr),+)',
          matched: '$x = 9',
          rest: '4, 7, 2',
          result: 'std::cmp::min(9, min_val!(4, 7, 2))',
          note: 'Peels off the head 9 and wraps the tail in a recursive call.',
        },
        {
          call: 'min_val!(4, 7, 2)',
          arm: '($x:expr, $($rest:expr),+)',
          matched: '$x = 4',
          rest: '7, 2',
          result: 'std::cmp::min(9, std::cmp::min(4, min_val!(7, 2)))',
          note: 'Peels off 4 and forwards 7, 2.',
        },
        {
          call: 'min_val!(7, 2)',
          arm: '($x:expr, $($rest:expr),+)',
          matched: '$x = 7',
          rest: '2',
          result: 'std::cmp::min(9, std::cmp::min(4, std::cmp::min(7, min_val!(2))))',
          note: 'Peels off 7; only one expression (2) remains.',
        },
        {
          call: 'min_val!(2)',
          arm: '($x:expr)',
          matched: '$x = 2',
          rest: '(done)',
          result: 'std::cmp::min(9, std::cmp::min(4, std::cmp::min(7, 2)))  // evaluates to 2',
          note: 'Base case matches the single expression 2 and ends the recursion. Running the program prints 2.',
        },
      ],
    },
  ];

  interface FollowCase {
    label: string;
    ok: boolean;
    output: string;
    say: string;
  }

  const followCases: FollowCase[] = [
    {
      label: '$a:expr => $b:expr',
      ok: true,
      output: 'Compiles. pair!(1 + 2 => 3 * 4) prints (3, 12)',
      say: '=> is in the allowed follow set for expr (only =>, , or ;).',
    },
    {
      label: '$a:expr + $b:expr',
      ok: false,
      output: 'error: `$a:expr` is followed by `+`, which is not allowed for `expr` fragments\n  = note: allowed there are: `=>`, `,` or `;`',
      say: 'Rejected: + can continue an expression, so rustc refuses it after :expr to prevent ambiguity.',
    },
    {
      label: '$e:expr $x:ident',
      ok: false,
      output: 'error: `$e:expr` is followed by `$x:ident`, which is not allowed for `expr` fragments\n  = note: allowed there are: `=>`, `,` or `;`',
      say: 'Rejected: another metavariable like $x:ident is not in expr\'s follow set.',
    },
    {
      label: '$t:ty => $name:ident',
      ok: true,
      output: 'Compiles. alias_size!(u64 => U64_BYTES) prints 8',
      say: 'Allowed: => is in the follow set for ty ({, [, =>, ,, >, =, :, ;, |, as, where, or :block).',
    },
    {
      label: '$t:ty + $u:ty',
      ok: false,
      output: 'error: `$t:ty` is followed by `+`, which is not allowed for `ty` fragments\n  = note: allowed there are: `{`, `[`, `=>`, `,`, `>`, `=`, `:`, `;`, `|`, `as` or `where`',
      say: 'Rejected: + can appear in trait-object types (like dyn Read + Send), so + cannot follow :ty.',
    },
    {
      label: '$a:ident + $b:ident',
      ok: true,
      output: 'Compiles. add_vars!(x + y) prints 7',
      say: 'Allowed: ident is always one token, so any token may follow it without ambiguity.',
    },
  ];

  let traceIdx = $state(0);
  let stepIdx = $state(0);
  let followIdx = $state(0);

  const trace = $derived(traces[traceIdx]);
  const step = $derived(trace.steps[stepIdx]);
  const follow = $derived(followCases[followIdx]);

  function pickTrace(i: number) {
    traceIdx = i;
    stepIdx = 0;
  }
</script>

<div class="board">
  <p>Step through a recursive macro peeling one piece per expansion.</p>
  <div class="row" role="group" aria-label="Recursive macro example">
    {#each traces as t, i}
      <button type="button" class="mono" aria-pressed={traceIdx === i} onclick={() => pickTrace(i)}>
        {t.label}
      </button>
    {/each}
  </div>

  <div class="row" role="group" aria-label="Step controls">
    <button type="button" onclick={() => (stepIdx = Math.max(0, stepIdx - 1))} disabled={stepIdx === 0}>
      Back
    </button>
    <button type="button" onclick={() => (stepIdx = Math.min(trace.steps.length - 1, stepIdx + 1))} disabled={stepIdx === trace.steps.length - 1}>
      Next
    </button>
    <button type="button" onclick={() => (stepIdx = 0)} disabled={stepIdx === 0}>Reset</button>
    <span class="step-num mono">Step {stepIdx + 1} of {trace.steps.length}</span>
  </div>

  <div class="panel" aria-live="polite">
    <div class="field">
      <span class="tag">Current invocation</span>
      <pre>{step.call}</pre>
    </div>
    <div class="field">
      <span class="tag">Matched arm</span>
      <pre>{step.arm}</pre>
    </div>
    <div class="split">
      <div class="sub">
        <span class="tag">Captured front</span>
        <span class="mono">{step.matched}</span>
      </div>
      <div class="sub">
        <span class="tag">Remaining tail</span>
        <span class="mono">{step.rest}</span>
      </div>
    </div>
    <div class="field out">
      <span class="tag">Rewrites to</span>
      <pre>{step.result}</pre>
    </div>
  </div>
  <p class="say" aria-live="polite">{step.note}</p>

  <hr />

  <p>Test which tokens may follow a fragment specifier (real rustc 1.100.1 checks):</p>
  <div class="row" role="group" aria-label="Follow-set matcher">
    {#each followCases as f, i}
      <button type="button" class="mono" aria-pressed={followIdx === i} onclick={() => (followIdx = i)}>
        {f.label}
      </button>
    {/each}
  </div>

  <div class="panel" class:ok-box={follow.ok} class:err-box={!follow.ok} aria-live="polite">
    <span class="tag">{follow.ok ? 'Accepted by rustc' : 'Rejected by rustc'}</span>
    <pre>{follow.output}</pre>
  </div>
  <p class="say" aria-live="polite">{follow.say}</p>
</div>

<style>
  button:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }
  .step-num {
    color: var(--soft);
    font-size: 0.9rem;
  }
  .panel {
    background: var(--panel);
    border: 1.5px solid var(--line);
    border-radius: var(--radius-s);
    padding: 0.85rem;
    display: grid;
    gap: 0.6rem;
    min-width: 0;
  }
  .panel.ok-box {
    border-color: var(--good);
  }
  .panel.err-box {
    border-color: var(--mut);
  }
  .field {
    display: grid;
    gap: 0.2rem;
    min-width: 0;
  }
  .field.out {
    border-top: 1px solid var(--line);
    padding-top: 0.55rem;
  }
  .split {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(11rem, 1fr));
    gap: 0.5rem;
  }
  .sub {
    background: var(--raised);
    border: 1px solid var(--line);
    border-radius: 5px;
    padding: 0.45rem 0.65rem;
    display: grid;
    gap: 0.15rem;
    font-size: 0.88rem;
    min-width: 0;
    overflow-wrap: anywhere;
  }
  .tag {
    font-size: 0.82rem;
    color: var(--soft);
  }
  pre {
    font-size: 0.88rem;
    line-height: 1.5;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
  }
  hr {
    border: 0;
    border-top: 1px solid var(--line);
    margin: 0.25rem 0;
  }
</style>
