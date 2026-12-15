// Runs the program of every trace (course covers and lessons) and compares its real output with the output the trace shows.
// Run: pnpm verify:traces [course ...]
import { execFileSync } from 'node:child_process';
import { globSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve, sep } from 'node:path';
import { pathToFileURL } from 'node:url';

/** How to run a trace in each language. Loose lines are put in a main function. Add an entry with each new course. */
const languages = {
  rust: { file: 'm.rs', wrap: (s) => (s.includes('fn main') ? s : `fn main() {\n${s}\n}`), run: [['rustc', '--edition', '2024', '-A', 'warnings', '-o', 'm', 'm.rs'], ['./m']] },
  python: { file: 'm.py', wrap: (s) => s, run: [['python3', 'm.py']] },
  javascript: { file: 'm.js', wrap: (s) => s, run: [['node', 'm.js']] },
  java: { file: 'M.java', wrap: (s) => (s.includes('void main') ? `class M {\n${s}\n}` : `class M { public static void main(String[] args) {\n${s}\n} }`), run: [['java', 'M.java']] },
  go: { file: 'm.go', wrap: (s) => `package main\nimport "fmt"\n${s.includes('slices.') ? 'import "slices"\n' : ''}${s.includes('func main') ? s : `func main() {\n${s}\n}`}`, run: [['go', 'run', 'm.go']] },
  cpp: { file: 'm.cpp', wrap: (s) => `#include <iostream>\n#include <vector>\n${s.includes('int main') ? s : `int main() {\n${s}\n}`}`, run: [['g++', '-std=c++20', '-o', 'm', 'm.cpp'], ['./m']] },
};

const only = process.argv.slice(2);
let failed = false;
for (const path of globSync(['courses/*/*/cover.ts', 'courses/*/*/lessons/*/traces.ts']).sort()) {
  const course = path.split(sep)[2];
  if (only.length && !only.includes(course)) continue;
  const module = await import(pathToFileURL(resolve(path)).href);
  for (const trace of module.traces ?? [module.default]) {
    const expected = trace.steps.at(-1).output;
    const dir = mkdtempSync(join(tmpdir(), 'trace-'));
    let result;
    try {
      // Courses on the AI shelf show their programs in Python.
      const language = languages[course] ?? (path.split(sep)[1] === 'ai' ? languages.python : undefined);
      if (!language) throw new Error('no entry in tools/verify-traces.mjs');
      writeFileSync(join(dir, language.file), language.wrap(trace.source));
      let output = '';
      for (const [command, ...args] of language.run) {
        try {
          output = execFileSync(command, args, { cwd: dir, encoding: 'utf8', stdio: 'pipe' });
          if (trace.panics && command !== language.run[0][0]) throw new Error('the trace ends in a panic, but the program exited normally');
        } catch (error) {
          // A Rust panic exits with 101. Its message names a thread id that changes, so only stdout is compared.
          if (!trace.panics || error.status !== 101) throw error;
          output = error.stdout;
        }
      }
      result = output.trim() === expected ? 'ok' : `FAILED: printed ${JSON.stringify(output.trim())}, the trace shows ${JSON.stringify(expected)}`;
    } catch (error) {
      result = `FAILED: ${error.stderr || error.message}`;
    } finally {
      rmSync(dir, { recursive: true });
    }
    if (result !== 'ok') failed = true;
    console.log(`${path} [${trace.label}]: ${result}`);
  }
}
process.exitCode = failed ? 1 : 0;
