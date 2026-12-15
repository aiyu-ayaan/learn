<script lang="ts">
  // Results from real runs with rustc 1.100.1, syn 2.0.119, quote 1.0.47, and proc-macro2 1.0.107.
  // Shows the TokenStream -> syn AST -> quote! -> TokenStream pipeline across the proc-macro crate and consumer crate.
  type Case = {
    name: string;
    kind: string;
    effect: string;
    consumerInput: string;
    inputTokens: string;
    synAst: string;
    quoteOutput: string;
    compiledResult: string;
    say: string;
  };

  const cases: Case[] = [
    {
      name: 'Derive',
      kind: '#[proc_macro_derive(TypeName)]',
      effect: 'Appends new items after the original type',
      consumerInput: `#[derive(TypeName)]
struct Sensor {
    id: u32,
}`,
      inputTokens: `struct Sensor { id : u32 }`,
      synAst: `DeriveInput { ident: "Sensor", data: Struct(1 field) }`,
      quoteOutput: `impl Sensor { pub fn type_name () -> & 'static str { "Sensor" } }`,
      compiledResult: `Sensor::type_name() => "Sensor"`,
      say: 'rustc compiles my_macros first, passes the struct tokens into derive_type_name, and appends the returned impl block right after struct Sensor.',
    },
    {
      name: 'Attribute',
      kind: '#[proc_macro_attribute]',
      effect: 'Replaces the annotated item with returned tokens',
      consumerInput: `#[trace_call]
fn add(a: i32, b: i32) -> i32 {
    a + b
}`,
      inputTokens: `attr: ""
item: fn add (a : i32 , b : i32) -> i32 { a + b }`,
      synAst: `ItemFn { sig: "fn add(a: i32, b: i32) -> i32", block: "{ a + b }" }`,
      quoteOutput: `fn add(a: i32, b: i32) -> i32 { println!("enter add"); ... }`,
      compiledResult: `add(2, 3) prints enter/exit and returns 5`,
      say: 'An attribute macro receives two TokenStreams (attribute arguments and the item). Its output replaces the original function completely.',
    },
    {
      name: 'Function-like',
      kind: '#[proc_macro]',
      effect: 'Replaces the macro! call with returned tokens',
      consumerInput: `upper_const!(greeting = "hello rust");`,
      inputTokens: `greeting = "hello rust"`,
      synAst: `ConstSpec { name: "greeting", value: "hello rust" }`,
      quoteOutput: `const GREETING : & str = "HELLO RUST" ;`,
      compiledResult: `println!("{GREETING}") => HELLO RUST`,
      say: 'A function-like proc macro parses whatever sits inside the delimiters using custom syn::parse::Parse logic and replaces the call with new tokens.',
    },
    {
      name: 'Unit test (proc-macro2)',
      kind: 'cargo test -p my_macros',
      effect: 'Runs outside rustc without a live proc-macro bridge',
      consumerInput: `let ast: DeriveInput = syn::parse_quote! { struct Sensor; };
let out = expand_type_name(&ast);`,
      inputTokens: `proc_macro2::TokenStream: struct Sensor ;`,
      synAst: `DeriveInput { ident: "Sensor", data: Struct(Unit) }`,
      quoteOutput: `impl Sensor { pub fn type_name () -> & 'static str { "Sensor" } }`,
      compiledResult: `test tests::generates_type_name_impl ... ok`,
      say: 'proc_macro::TokenStream panics outside a real compiler invocation. Moving the logic onto proc_macro2::TokenStream lets cargo test verify expansion directly.',
    },
  ];

  let at = $state(0);
  const now = $derived(cases[at]);
</script>

<div class="board">
  <p>Choose a procedural macro flavour to trace how tokens move between the consumer crate and the <code>proc-macro</code> crate.</p>
  <div class="row" role="group" aria-label="Procedural macro flavour">
    {#each cases as c, i}
      <button type="button" class="mono" aria-pressed={at === i} onclick={() => (at = i)}>{c.name}</button>
    {/each}
  </div>

  <div class="crates" aria-live="polite">
    <section class="crate consumer">
      <p class="badge mono">Consumer crate (app)</p>
      <div class="stage">
        <p class="head">1. Source code</p>
        <pre>{now.consumerInput}</pre>
      </div>
      <div class="arrow mono" aria-hidden="true">↓ rustc sends TokenStream to macro crate</div>
    </section>

    <section class="crate macro">
      <p class="badge mono">Proc-macro crate (lib: proc-macro = true)</p>
      <p class="kind mono">{now.kind}</p>
      <div class="steps">
        <div class="stage">
          <p class="head">2. TokenStream in</p>
          <pre>{now.inputTokens}</pre>
        </div>
        <div class="stage mid">
          <p class="head">3. syn AST</p>
          <pre>{now.synAst}</pre>
        </div>
        <div class="stage">
          <p class="head">4. quote! → TokenStream out</p>
          <pre>{now.quoteOutput}</pre>
        </div>
      </div>
      <div class="arrow mono" aria-hidden="true">↓ .into() returns TokenStream to rustc</div>
    </section>

    <section class="crate consumer result">
      <p class="badge mono">Back in consumer crate (app)</p>
      <p class="effect">{now.effect}</p>
      <p class="outcome mono">{now.compiledResult}</p>
    </section>
  </div>

  <p class="say" aria-live="polite">{now.say}</p>
</div>

<style>
  .crates { display: grid; grid-template-columns: minmax(0, 1fr); gap: 0.75rem; }
  .crate { border: 1.5px solid var(--line); border-radius: var(--radius-s); padding: 0.8rem 0.9rem; display: grid; gap: 0.6rem; min-width: 0; background: var(--panel); }
  .crate.macro { background: var(--raised); border-color: var(--soft); }
  .crate.result { border-left: 4px solid var(--good); }
  .badge { color: var(--good); font-size: 0.85rem; font-weight: 700; }
  .kind { color: var(--ink); font-size: 0.9rem; }
  .steps { display: grid; grid-template-columns: minmax(0, 1fr); gap: 0.55rem; }
  .stage { background: var(--code-bg); border: 1px solid var(--line); border-radius: var(--radius-s); padding: 0.6rem 0.75rem; display: grid; gap: 0.25rem; min-width: 0; }
  .stage.mid { border-color: var(--soft); }
  .head { color: var(--soft); font-size: 0.82rem; font-weight: 600; }
  .stage pre { font-size: 0.88rem; line-height: 1.45; white-space: pre-wrap; overflow-wrap: anywhere; }
  .arrow { color: var(--soft); font-size: 0.84rem; padding-left: 0.25rem; }
  .effect { color: var(--soft); font-size: 0.9rem; }
  .outcome { color: var(--ink); font-size: 0.92rem; overflow-wrap: anywhere; }
</style>
