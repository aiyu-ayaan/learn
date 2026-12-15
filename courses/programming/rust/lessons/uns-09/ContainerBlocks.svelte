<script lang="ts">
  // Results from real runs with rustc 1.100.1 (edition 2024):
  // size_of::<Option<*mut u8>>() == 16, size_of::<Option<NonNull<u8>>>() == 8, size_of::<PhantomData<String>>() == 0.
  type Tab = 'niche' | 'variance' | 'dropck';

  const tabs: { id: Tab; label: string }[] = [
    { id: 'niche', label: 'Niche layout' },
    { id: 'variance', label: 'Variance' },
    { id: 'dropck', label: 'Drop check' },
  ];

  let tab = $state<Tab>('niche');
</script>

<div class="board">
  <p>Inspect the three jobs of <code>NonNull&lt;T&gt;</code>, <code>PhantomData&lt;T&gt;</code>, and drop check on <code>rustc 1.100.1</code>.</p>

  <div class="row" role="group" aria-label="Container building block aspect">
    {#each tabs as t}
      <button type="button" class="mono" aria-pressed={tab === t.id} onclick={() => (tab = t.id)}>{t.label}</button>
    {/each}
  </div>

  {#if tab === 'niche'}
    <div class="stack" aria-live="polite">
      <div class="layout-row">
        <div class="head">
          <span class="mono">Option&lt;*mut u8&gt;</span>
          <span class="badge mono">16 bytes</span>
        </div>
        <div class="bytes" role="img" aria-label="Option of raw pointer: 1 byte tag, 7 bytes padding, 8 bytes pointer, 16 bytes total">
          <span class="paper cell" style:flex="1">tag (1B)</span>
          <span class="pad cell" style:flex="3">padding (7B)</span>
          <span class="paper cell" style:flex="4">ptr (8B, 0 allowed)</span>
        </div>
      </div>

      <div class="layout-row">
        <div class="head">
          <span class="mono">Option&lt;NonNull&lt;u8&gt;&gt;</span>
          <span class="badge ok mono">8 bytes</span>
        </div>
        <div class="bytes" role="img" aria-label="Option of NonNull: 8 bytes pointer where 0 encodes None">
          <span class="paper cell" style:flex="1">ptr (8B; 0 = None, non-zero = Some)</span>
        </div>
      </div>

      <div class="layout-row">
        <div class="head">
          <span class="mono">PhantomData&lt;String&gt;</span>
          <span class="badge ok mono">0 bytes</span>
        </div>
        <div class="zero mono">zero-sized marker: adds no fields in memory at run time</div>
      </div>
    </div>
    <p class="say" aria-live="polite">
      Because <code>*mut u8</code> can be null (0), <code>Option&lt;*mut u8&gt;</code> needs an extra tag byte plus 7 bytes of alignment padding (16 bytes). <code>NonNull&lt;u8&gt;</code> forbids 0, so <code>Option</code> reuses 0 for <code>None</code> and stays 8 bytes. <code>PhantomData&lt;T&gt;</code> takes 0 bytes.
    </p>
  {:else if tab === 'variance'}
    <div class="compare" aria-live="polite">
      <div class="card">
        <span class="mono title">*mut &amp;'static str -&gt; *mut &amp;'a str</span>
        <span class="status mono">invariant (refused)</span>
        <pre class="snip">error: lifetime may not live long enough
  = note: mutable pointers are invariant over their type parameter</pre>
      </div>
      <div class="card yes">
        <span class="mono title">NonNull&lt;&amp;'static str&gt; -&gt; NonNull&lt;&amp;'a str&gt;</span>
        <span class="status mono">covariant (compiles)</span>
        <pre class="snip">fn shorten_nonnull&lt;'a&gt;(p: NonNull&lt;&amp;'static str&gt;)
    -&gt; NonNull&lt;&amp;'a str&gt; &#123; p &#125;
// prints: hi</pre>
      </div>
    </div>
    <p class="say" aria-live="polite">
      <code>*mut T</code> is invariant over <code>T</code>, which would prevent a custom <code>Vec&lt;&amp;'static str&gt;</code> from shrinking to <code>Vec&lt;&amp;'a str&gt;</code>. <code>NonNull&lt;T&gt;</code> is covariant over <code>T</code>, matching owning containers like <code>Box&lt;T&gt;</code> and <code>Vec&lt;T&gt;</code>.
    </p>
  {:else}
    <div class="compare" aria-live="polite">
      <div class="card yes">
        <span class="mono title">Box&lt;&amp;'a i32&gt; (no Drop on &amp;i32)</span>
        <span class="status mono">compiles</span>
        <pre class="snip">let (b1, val1);
val1 = 42;
b1 = Box::new(&amp;val1);
// val1 drops before b1: safe because &amp;i32 has no Drop</pre>
      </div>
      <div class="card">
        <span class="mono title">Box&lt;PrintOnDrop&lt;'a&gt;&gt; (has Drop)</span>
        <span class="status mono">E0597 (refused)</span>
        <pre class="snip">error[E0597]: `val2` does not live long enough
  `val2` dropped here while still borrowed
  borrow might be used here, when `b2` is dropped</pre>
      </div>
    </div>
    <p class="say" aria-live="polite">
      Drop check requires borrowed data to strictly outlive any destructor that might read it. In <code>std</code>, <code>Box&lt;T&gt;</code> pairs unstable <code>#[may_dangle]</code> with <code>PhantomData&lt;T&gt;</code> so <code>Box&lt;&amp;i32&gt;</code> compiles while <code>Box&lt;PrintOnDrop&lt;'_&gt;&gt;</code> is rejected.
    </p>
  {/if}
</div>

<style>
  .stack { display: grid; gap: 0.9rem; }
  .layout-row { display: grid; gap: 0.35rem; }
  .head { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 0.4rem; align-items: center; font-size: 0.92rem; }
  .badge {
    font-size: 0.8rem;
    padding: 0.1rem 0.45rem;
    border-radius: 4px;
    border: 1px solid var(--line);
    color: var(--soft);
  }
  .badge.ok { border-color: var(--good); color: var(--good); }
  .bytes { display: flex; gap: 3px; min-height: 2.6rem; }
  .cell {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0.35rem 0.45rem;
    border-radius: 4px;
    font-size: 0.82rem;
    text-align: center;
    min-width: 0;
    overflow-wrap: anywhere;
  }
  .pad {
    background: var(--panel);
    color: var(--soft);
    border: 1px dashed var(--line);
    font-family: var(--code);
  }
  .zero {
    background: var(--panel);
    border: 1px dashed var(--line);
    border-radius: 4px;
    padding: 0.45rem 0.65rem;
    color: var(--soft);
    font-size: 0.85rem;
  }
  .compare {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.65rem;
  }
  .card {
    background: var(--panel);
    border: 1px solid var(--line);
    border-left: 4px solid var(--off);
    border-radius: var(--radius-s);
    padding: 0.7rem 0.8rem;
    display: grid;
    gap: 0.35rem;
    align-content: start;
  }
  .card.yes { border-left-color: var(--good); }
  .title { font-size: 0.88rem; font-weight: 700; overflow-wrap: anywhere; }
  .status { font-size: 0.82rem; color: var(--soft); }
  .card.yes .status { color: var(--good); }
  .snip {
    background: var(--code-bg);
    border: 1px solid var(--line);
    border-radius: 4px;
    padding: 0.5rem 0.6rem;
    font-size: 0.8rem;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
  }
  @media (max-width: 40rem) {
    .compare { grid-template-columns: minmax(0, 1fr); }
    .bytes { flex-direction: column; }
  }
</style>
