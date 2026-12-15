<script lang="ts">
  // Results from real runs with rustc 1.100.1 and cargo 1.100.1 (edition 2024).
  type View = 'hygiene' | 'scope' | 'export';
  let view = $state<View>('hygiene');
</script>

<div class="board">
  <p>Switch views to inspect hygiene contexts, macro scope order, and cross-crate resolution with <span class="mono">$crate</span>.</p>
  <div class="row" role="group" aria-label="Diagram view">
    <button type="button" aria-pressed={view === 'hygiene'} onclick={() => (view = 'hygiene')}>
      Mixed-site hygiene
    </button>
    <button type="button" aria-pressed={view === 'scope'} onclick={() => (view = 'scope')}>
      Textual vs path scope
    </button>
    <button type="button" aria-pressed={view === 'export'} onclick={() => (view = 'export')}>
      #[macro_export] &amp; $crate
    </button>
  </div>

  {#if view === 'hygiene'}
    <div class="two-col" role="img" aria-label="Mixed-site hygiene: local x resolves at the definition site (1), while item tag() resolves at the invocation site (call-site fn).">
      <div class="box def">
        <span class="tag">Definition site (locals &amp; labels)</span>
        <pre>let x = 1;
fn tag() -&gt; &amp;'static str &#123; "def-site fn" &#125;

macro_rules! check &#123;
    () =&gt; &#123; (x, tag()) &#125;;
&#125;</pre>
        <p class="pill good mono">x resolves here -&gt; 1</p>
      </div>

      <div class="box call">
        <span class="tag">Invocation site (items: fn, struct, mod)</span>
        <pre>&#123;
    let x = 99;
    fn tag() -&gt; &amp;'static str &#123; "call-site fn" &#125;
    let (num, name) = check!();
    println!("x=&#123;num&#125;, tag=&#123;name&#125;");
&#125;</pre>
        <p class="pill owner mono">tag() resolves here -&gt; "call-site fn"</p>
      </div>
    </div>
    <div class="result-bar mono">Output: x=1, tag=call-site fn</div>
    <p class="say" aria-live="polite">
      Mixed-site hygiene splits lookup in two: local variables and loop or block labels resolve at the macro definition site, while items like functions resolve at the invocation site.
    </p>
  {:else if view === 'scope'}
    <div class="two-col" role="img" aria-label="Textual scope only sees macros defined earlier in the file; path-based scope via pub(crate) use works anywhere in the crate.">
      <div class="box">
        <span class="tag">Textual scope (default)</span>
        <pre class="bad-line">hello!();          // ERROR: not in scope yet</pre>
        <pre>macro_rules! hello &#123;
    () =&gt; &#123; println!("hi"); &#125;;
&#125;</pre>
        <pre class="ok-line">hello!();          // OK: below the definition</pre>
      </div>

      <div class="box def">
        <span class="tag">Path-based scope (re-export or export)</span>
        <pre class="ok-line">fn main() &#123;
    helpers::greet!(); // OK even above mod helpers
&#125;

mod helpers &#123;
    macro_rules! greet &#123; () =&gt; &#123; ... &#125;; &#125;
    pub(crate) use greet;
&#125;</pre>
      </div>
    </div>
    <div class="result-bar mono">Textual error: cannot find macro `hello` in this scope (note: appears later)</div>
    <p class="say" aria-live="polite">
      By default, macro_rules! has textual scope: it is visible only after its definition until its block or module ends. Re-exporting with pub(crate) use (or #[macro_export]) gives it path-based scope like a normal item.
    </p>
  {:else}
    <div class="two-col" role="img" aria-label="In crate mylib, #[macro_export] places log_msg! at the crate root, and $crate::format_tag points back to mylib::format_tag from crate app.">
      <div class="box def">
        <span class="tag">Defining crate: mylib (src/lib.rs)</span>
        <pre>pub fn format_tag(msg: &amp;str) -&gt; String &#123;
    format!("[mylib] &#123;msg&#125;")
&#125;

#[macro_export]
macro_rules! log_msg &#123;
    ($msg:expr) =&gt; &#123;
        $crate::format_tag($msg)
    &#125;;
&#125;</pre>
        <p class="pill good mono">#[macro_export] exports at mylib::log_msg!</p>
      </div>

      <div class="box call">
        <span class="tag">Caller crate: app (src/main.rs)</span>
        <pre>fn main() &#123;
    // format_tag is NOT imported here
    println!("&#123;&#125;", mylib::log_msg!("started"));
&#125;</pre>
        <p class="pill owner mono">$crate expands to mylib here</p>
        <p class="note">Without $crate: E0425 cannot find function `format_tag`.</p>
        <p class="note">Without pub: E0603 function `format_tag` is private.</p>
      </div>
    </div>
    <div class="result-bar mono">cargo run -p app -&gt; [mylib] started</div>
    <p class="say" aria-live="polite">
      #[macro_export] places the macro at the crate root. Inside the macro, $crate always refers to the defining crate, so callers do not need to import helper items—though those helpers must still be pub.
    </p>
  {/if}
</div>

<style>
  .two-col {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(15rem, 1fr));
    gap: 0.75rem;
  }
  .box {
    background: var(--panel);
    border: 1.5px solid var(--line);
    border-radius: var(--radius-s);
    padding: 0.8rem;
    display: grid;
    gap: 0.5rem;
    align-content: start;
    min-width: 0;
  }
  .box.def {
    border-color: var(--good);
  }
  .box.call {
    border-color: var(--owner);
  }
  .tag {
    font-size: 0.85rem;
    color: var(--soft);
  }
  pre {
    font-size: 0.86rem;
    line-height: 1.5;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
  }
  .bad-line {
    border-left: 3px solid var(--mut);
    padding-left: 0.5rem;
    color: var(--mut-on-mat);
  }
  .ok-line {
    border-left: 3px solid var(--good);
    padding-left: 0.5rem;
  }
  .pill {
    font-size: 0.84rem;
    padding: 0.25rem 0.55rem;
    border-radius: 4px;
    background: var(--raised);
    border: 1px solid var(--line);
  }
  .pill.good {
    border-color: var(--good);
    color: var(--good);
  }
  .pill.owner {
    border-color: var(--owner);
    color: var(--owner);
  }
  .note {
    font-size: 0.86rem;
    color: var(--soft);
  }
  .result-bar {
    background: var(--raised);
    border: 1px solid var(--line);
    border-radius: var(--radius-s);
    padding: 0.55rem 0.8rem;
    font-size: 0.88rem;
    overflow-wrap: anywhere;
  }
</style>
