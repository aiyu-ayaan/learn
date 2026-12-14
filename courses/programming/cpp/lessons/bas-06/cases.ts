import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  { name: 'const', code: 'int n;\nstd::cin >> n;\nconst int size = n;', mark: ['const int size'], title: 'Known when this line runs', result: 'size cannot change afterwards', say: 'The value may come from anywhere, even from the keyboard. After this line, nobody can change size.' },
  { name: 'constexpr variable', code: 'constexpr int size = 4 * 4;\nint table[size];', mark: ['constexpr int size'], title: 'Known when you compile', result: 'table has 16 places', say: 'The compiler calculates the value. So it can be used where C++ needs a fixed number, such as the length of an array.' },
  { name: 'constexpr function', code: 'constexpr int square(int n) {\n    return n * n;\n}\nstatic_assert(square(4) == 16);', mark: ['constexpr int square', 'static_assert'], title: 'Can run in the compiler', result: 'checked before the program starts', say: 'With fixed arguments, the compiler can run it. With others, it runs like any function.' },
  { name: 'const reference', code: 'int n = 5;\nconst int& r = n;\nn = 6;\nstd::cout << r;', mark: ['const int& r'], title: 'A promise of r only', result: '6', say: 'You cannot change n through r. But n itself is not const, so it may change, and r shows it.' },
];
