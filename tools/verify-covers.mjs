// Runs the program on every course cover and compares its real output with the output the trace shows.
// Run: pnpm verify:covers [course ...]
import { execFileSync } from 'node:child_process';
import { globSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

/** How to run four loose lines in each language. Add an entry with each new course. */
const languages = {
  rust: { file: 'm.rs', wrap: (s) => `fn main() {\n${s}\n}`, run: [['rustc', '-o', 'm', 'm.rs'], ['./m']] },
  python: { file: 'm.py', wrap: (s) => s, run: [['python3', 'm.py']] },
  javascript: { file: 'm.js', wrap: (s) => s, run: [['node', 'm.js']] },
  java: { file: 'M.java', wrap: (s) => `class M { public static void main(String[] x) {\n${s}\n} }`, run: [['java', 'M.java']] },
  go: { file: 'm.go', wrap: (s) => `package main\nimport "fmt"\nfunc main() {\n${s}\n}`, run: [['go', 'run', 'm.go']] },
  cpp: { file: 'm.cpp', wrap: (s) => `#include <iostream>\n#include <vector>\nint main() {\n${s}\n}`, run: [['g++', '-std=c++20', '-o', 'm', 'm.cpp'], ['./m']] },
};

const only = process.argv.slice(2);
let failed = false;
for (const path of globSync('courses/*/*/cover.ts').sort()) {
  const course = basename(dirname(path));
  if (only.length && !only.includes(course)) continue;
  const { default: trace } = await import(pathToFileURL(resolve(path)).href);
  const expected = trace.steps.at(-1).output;
  const dir = mkdtempSync(join(tmpdir(), 'cover-'));
  let result;
  try {
    const language = languages[course];
    if (!language) throw new Error('no entry in tools/verify-covers.mjs');
    writeFileSync(join(dir, language.file), language.wrap(trace.source));
    let output = '';
    for (const [command, ...args] of language.run) output = execFileSync(command, args, { cwd: dir, encoding: 'utf8', stdio: 'pipe' });
    result = output.trim() === expected ? 'ok' : `FAILED: printed ${JSON.stringify(output.trim())}, the trace shows ${JSON.stringify(expected)}`;
  } catch (error) {
    result = `FAILED: ${error.stderr || error.message}`;
  } finally {
    rmSync(dir, { recursive: true });
  }
  if (result !== 'ok') failed = true;
  console.log(`${course}: ${result}`);
}
process.exitCode = failed ? 1 : 0;
