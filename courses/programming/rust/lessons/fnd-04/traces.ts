import type { Local, Step, Trace } from '../../../../../src/lib/trace.ts';

const int = (frame: string, name: string, text: string, copiedFrom?: string): Local => ({
  id: `${frame}.${name}`, name, type: 'i32', state: 'live', fields: [{ bytes: 4, text }], copiedFrom,
});
const step = (line: number, main: Local[], square: Local[] | undefined, note: string, output?: string): Step => ({
  line, heap: [], note, output,
  frames: [{ name: 'main', locals: main }, ...(square ? [{ name: 'square', locals: square }] : [])],
});
const side = int('main', 'side', '4');
const n = int('square', 'n', '4');
const result = int('square', 'result', '16');
const area = int('main', 'area', '16');

export const traces: Trace[] = [{
  version: 1, origin: 'authored', label: 'square(side)',
  caveat: 'One square is one byte. This is an illustration: a real frame also holds the place to return to, and the compiler may keep small values in the processor instead.',
  source: `fn square(n: i32) -> i32 {
    let result = n * n;
    result
}

fn main() {
    let side = 4;
    let area = square(side);
    println!("{area}");
}`,
  steps: [
    step(6, [], undefined, 'main is called. It gets a frame: space on the stack for its variables.'),
    step(7, [side], undefined, 'side is stored in the frame of main. It takes 4 bytes.'),
    step(1, [side], [{ ...n, copiedFrom: 'main.side' }], 'main calls square. A new frame goes on the stack, and the value of side is copied into n.'),
    step(2, [side], [n, result], 'result belongs to square. main cannot see it, and square cannot see side.'),
    step(3, [side], [n, result], 'square is finished. It will hand the value 16 back to main.'),
    step(8, [side, area], undefined, 'The frame of square is gone, with n and result in it. The returned value is stored in area.'),
    step(9, [side, area], undefined, 'main prints area.', '16'),
  ],
}];
