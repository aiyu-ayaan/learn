<script lang="ts">
  // Results from real runs with rustc 1.100.1 (edition 2024).
  interface MacroCase {
    label: string;
    tokens: string[];
    source: string;
    expanded: string;
    checkTitle: string;
    checkStatus: 'ok' | 'err';
    checkOutput: string;
    stageNotes: [string, string, string];
  }

  const cases: MacroCase[] = [
    {
      label: 'say!(a, "hi", true)',
      tokens: ['a', ',', '"hi"', ',', 'true'],
      source: 'let a = 2 + 3;\nsay!(a, "hi", true);',
      expanded:
        'let a = 2 + 3;\nprintln!("{} = {:?}", "a", a);\nprintln!("{} = {:?}", "\\"hi\\"", "hi");\nprintln!("{} = {:?}", "true", true);',
      checkTitle: 'Type check passes and program prints',
      checkStatus: 'ok',
      checkOutput: 'a = 5\n"hi" = "hi"\ntrue = true',
      stageNotes: [
        'Rust splits the call into raw tokens inside (...): three expressions separated by commas, with three different types (i32, &str, bool).',
        'Macro expansion runs before type checking. One say! call becomes three println! calls, and stringify! turns each argument into its source text.',
        'The type checker sees three ordinary println! calls, checks each type (i32, &str, bool implements Debug), and the compiled binary prints all three lines.',
      ],
    },
    {
      label: 'vec![10, 20, 30]',
      tokens: ['10', ',', '20', ',', '30'],
      source: 'let nums = vec![10, 20, 30];\nprintln!("{nums:?}");',
      expanded:
        'let nums = {\n    let mut v = Vec::new();\n    v.push(10);\n    v.push(20);\n    v.push(30);\n    v\n};\nprintln!("{nums:?}");',
      checkTitle: 'Type check passes and program prints',
      checkStatus: 'ok',
      checkOutput: '[10, 20, 30]',
      stageNotes: [
        'vec! uses square brackets [...], which macro invocations allow alongside (...) and {...}. It receives three integer literal tokens.',
        'Expansion rewrites the list into Rust code that builds a Vec with those elements (std::vec! uses an internal slice helper for the same effect).',
        'Type checking infers Vec<i32> from the element literals and compiles the code with no runtime parsing of argument counts.',
      ],
    },
    {
      label: 'make_fn!(greet, ...)',
      tokens: ['greet', ',', '"hello from generated fn"'],
      source: 'make_fn!(greet, "hello from generated fn");\n\nfn main() {\n    greet();\n}',
      expanded:
        'fn greet() {\n    println!("{}", "hello from generated fn");\n}\n\nfn main() {\n    greet();\n}',
      checkTitle: 'Type check passes and program prints',
      checkStatus: 'ok',
      checkOutput: 'hello from generated fn',
      stageNotes: [
        'A normal function cannot create a new named function at item level. The macro receives the identifier token greet and a string literal.',
        'During expansion, Rust splices a brand-new fn greet() item directly into the module before name resolution and type checking finish.',
        'Now main() can call greet() like any hand-written function, and running the binary prints the generated message.',
      ],
    },
    {
      label: 'add_one!("two")',
      tokens: ['"two"'],
      source: 'let n = add_one!("two");\nprintln!("{n}");',
      expanded: 'let n = "two" + 1;\nprintln!("{n}");',
      checkTitle: 'Type checker rejects the expanded code',
      checkStatus: 'err',
      checkOutput:
        'error[E0369]: cannot add `{integer}` to `&str`\n --> main.rs:3:12\n  |\n3 |         $x + 1\n  |            ^ - {integer}\n...\n8 |     let n = add_one!("two");\n  |             --------------- in this macro invocation',
      stageNotes: [
        'The macro receives the token "two". At this stage, Rust has not checked whether "two" is a number or a string.',
        'Expansion succeeds! "two" is a valid expression, so add_one!("two") rewrites cleanly to "two" + 1.',
        'Only now does the type checker run. It rejects &str + {integer} with E0369 and points at both the macro body and the call site.',
      ],
    },
  ];

  const stages = ['1. Source tokens', '2. After expansion', '3. Type check & run'] as const;

  let caseIndex = $state(0);
  let stage = $state(0);

  const current = $derived(cases[caseIndex]);

  function selectCase(i: number) {
    caseIndex = i;
    stage = 0;
  }
</script>

<div class="board">
  <p>Choose a macro call, then step through the three compiler stages.</p>
  <div class="row" role="group" aria-label="Macro call">
    {#each cases as c, i}
      <button type="button" class="mono" aria-pressed={caseIndex === i} onclick={() => selectCase(i)}>
        {c.label}
      </button>
    {/each}
  </div>

  <div class="row" role="group" aria-label="Compiler stage">
    {#each stages as label, i}
      <button type="button" aria-pressed={stage === i} onclick={() => (stage = i)}>
        {label}
      </button>
    {/each}
  </div>

  <div class="panel" aria-live="polite">
    {#if stage === 0}
      <span class="tag">Source call</span>
      <pre>{current.source}</pre>
      <span class="tag">Input tokens inside delimiters</span>
      <div class="tokens">
        {#each current.tokens as tok}
          <span class="tok mono">{tok}</span>
        {/each}
      </div>
    {:else if stage === 1}
      <span class="tag">Generated Rust code (before type checking)</span>
      <pre>{current.expanded}</pre>
    {:else}
      <span class="tag" class:err-tag={current.checkStatus === 'err'}>{current.checkTitle}</span>
      <pre class:err-box={current.checkStatus === 'err'}>{current.checkOutput}</pre>
    {/if}
  </div>

  <p class="say" aria-live="polite">{current.stageNotes[stage]}</p>
</div>

<style>
  .panel {
    background: var(--panel);
    border: 1.5px solid var(--line);
    border-radius: var(--radius-s);
    padding: 0.9rem;
    display: grid;
    gap: 0.6rem;
    min-width: 0;
  }
  .tag {
    font-size: 0.85rem;
    color: var(--soft);
  }
  .err-tag {
    color: var(--mut-on-mat);
  }
  pre {
    font-size: 0.92rem;
    line-height: 1.55;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
  }
  .err-box {
    border-left: 3px solid var(--mut);
    padding-left: 0.75rem;
  }
  .tokens {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
  }
  .tok {
    background: var(--raised);
    border: 1px solid var(--line);
    border-radius: 4px;
    padding: 0.2rem 0.55rem;
    font-size: 0.9rem;
  }
</style>
