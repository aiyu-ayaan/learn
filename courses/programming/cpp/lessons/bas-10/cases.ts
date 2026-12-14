import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  { name: 'Full name', code: 'int main() {\n    std::cout << shop::price();\n}', mark: ['shop::price()'], title: 'Where does the compiler look?', result: 'Only in shop', say: 'The clearest form. The reader sees where the name comes from.' },
  { name: 'One name', code: 'int main() {\n    using shop::price;\n    std::cout << price();\n}', mark: ['using shop::price;'], title: 'Where does the compiler look?', result: 'In this block, where price now means shop::price', say: 'You bring in exactly one name, for one block. Good when you use it often.' },
  { name: 'Short name', code: 'namespace s = shop;\n\nint main() {\n    std::cout << s::price();\n}', mark: ['namespace s = shop;'], title: 'Where does the compiler look?', result: 'Only in shop, which is also called s', say: 'Useful for long names, such as std::filesystem.' },
  { name: 'All names', code: 'using namespace shop;\n\nint main() {\n    std::cout << price();\n}', mark: ['using namespace shop;'], title: 'Where does the compiler look?', result: 'In your file and in shop', say: 'All names of shop can now collide with yours, also names that a later version adds.' },
];
