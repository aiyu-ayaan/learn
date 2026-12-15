import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  { name: "s[0], s[-1]", code: "s = 'python'\nprint(s[0], s[-1])\nprint(len(s))", result: "p n\n6", say: "Counting starts at 0. A negative index counts from the end." },
  { name: "s[1:4]", code: "s = 'python'\nprint(s[1:4])\nprint(s[:2], s[2:])", result: "yth\npy thon", say: "A slice starts at the first number and stops before the second. It never includes the stop." },
  { name: "s[::-1]", code: "s = 'python'\nprint(s[::-1])\nprint(s[::2])", result: "nohtyp\npto", say: "The third number is the step. A step of -1 walks backwards." },
  { name: "Slice out of range", code: "s = 'python'\nprint(repr(s[2:99]))\nprint(repr(s[10:]))", result: "'thon'\n''", say: "A slice is forgiving. It cuts to what exists, and may give an empty text." },
  { name: "s[10]", code: "s = 'python'\nprint(s[10])", result: "IndexError: string index out of range", say: "One index has no such forgiveness. It must exist." },
  { name: "Make a new text", code: "s = 'python'\nt = 'P' + s[1:]\nprint(t, s)\nprint(s is t)", result: "Python python\nFalse", say: "The new text is a different object. The old one is untouched." },
];
