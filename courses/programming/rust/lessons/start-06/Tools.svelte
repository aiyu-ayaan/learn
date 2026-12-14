<script lang="ts">
  // Output of rustfmt 1.11.0 and Clippy 0.1.100 for the same file.
  const before = 'fn main() {\nlet name = "Ana".to_string();\n    if name.len() == 0 { return; }\n  println!("Hello, {}!",name);\n}';
  const after = 'fn main() {\n    let name = "Ana".to_string();\n    if name.len() == 0 {\n        return;\n    }\n    println!("Hello, {}!", name);\n}';
  const tools = [
    { run: 'Your file', out: before, say: 'This program is correct, but it is hard to read.' },
    { run: 'cargo fmt', out: after, say: 'rustfmt changes only the layout. The program does the same as before.' },
    { run: 'cargo clippy', out: 'warning: length comparison to zero\n --> src/main.rs:3:8\n  |\n3 |     if name.len() == 0 {\n  |        ^^^^^^^^^^^^^^^ help: using `is_empty` is clearer and more explicit: `name.is_empty()`', say: 'Clippy reads the meaning. It found code that works and could be clearer.' },
    { run: 'cargo clippy --fix', out: after.replace('name.len() == 0', 'name.is_empty()'), say: 'Clippy can make some changes for you. Read them before you keep them.' },
  ];
  let at = $state(0);
</script>
<div class="board">
  <div class="row">{#each tools as t, i}<button type="button" class:mono={i > 0} aria-pressed={at === i} onclick={() => (at = i)}>{t.run}</button>{/each}</div>
  <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
  <pre tabindex="0">{tools[at].out}</pre>
  <p class="say" aria-live="polite">{tools[at].say}</p>
</div>
<style>pre { min-height: 11.4rem; }</style>
