// Results from real runs with rustc 1.100.1, wasm-bindgen 0.2.130, Node 26.9.0 and headless Chrome 159.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: '1 Rust',
    code: `#[wasm_bindgen]
pub fn word_count(text: &str) -> usize {
    text.split_whitespace().count()
}`,
    mark: ['#[wasm_bindgen]'],
    title: 'Rust: a normal function, marked for export',
    result: `$ cargo build --release --target wasm32-unknown-unknown
target/wasm32-unknown-unknown/release/wordcount.wasm   66642 bytes`,
    say: 'The compiler makes WebAssembly instead of x86-64 code. The .wasm file knows only numbers: it cannot take a JavaScript string.',
  },
  {
    name: '2 glue',
    code: `$ wasm-bindgen --target web --out-dir pkg \\
    target/wasm32-unknown-unknown/release/wordcount.wasm`,
    title: 'wasm-bindgen writes the JavaScript side',
    result: `export function word_count(text) {
    const ptr0 = passStringToWasm0(text, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.word_count(ptr0, len0);
    return ret >>> 0;
}`,
    mark: ['passStringToWasm0', 'wasm.word_count(ptr0, len0)'],
    say: 'The glue allocates room inside the WebAssembly memory, copies the string there as bytes, and passes a pointer and a length: the two halves of a &str.',
  },
  {
    name: '3 files',
    code: `$ ls -l pkg`,
    title: 'What you ship',
    result: `47815 wordcount_bg.wasm
 7121 wordcount.js
 1632 wordcount.d.ts
  535 wordcount_bg.wasm.d.ts`,
    say: 'The .wasm file in pkg is 47815 bytes, against 66642 from cargo: wasm-bindgen rewrote it. The .d.ts files give TypeScript the types: word_count(text: string): number.',
  },
  {
    name: '4 browser',
    code: `<textarea id="text">the cat and the hat</textarea>
<p id="out"></p>
<script type="module">
  import init, { word_count, top_word } from './pkg/wordcount.js';
  await init();
  const text = document.getElementById('text');
  const out = document.getElementById('out');
  const show = () => {
    out.textContent = \`\${word_count(text.value)} words, most common: \${top_word(text.value) ?? 'none'}\`;
  };
  text.addEventListener('input', show);
  show();
</script>`,
    mark: ['await init();'],
    title: 'The page, served over HTTP',
    result: `5 words, most common: the
6 words, most common: be
0 words, most common: none`,
    say: 'Typed in turn: the starting text, "To be or not to be", and three spaces. Option<String> arrives in JavaScript as a string or undefined.',
  },
];
