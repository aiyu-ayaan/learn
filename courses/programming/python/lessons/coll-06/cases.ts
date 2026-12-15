import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {"name": "membership", "code": "seen = {3, 1, 2, 3, 1}\nprint(seen)\nprint(len(seen))\nprint(2 in seen, 9 in seen)", "result": "{1, 2, 3}\n3\nTrue False", "say": "A set keeps each item once. in asks the question with a hash, as a dict does for keys.", "mark": ["2 in seen"]},
  {"name": "remove duplicates", "code": "words = ['b', 'a', 'b', 'c', 'a']\nprint(sorted(set(words)))\nprint(list(dict.fromkeys(words)))", "result": "['a', 'b', 'c']\n['b', 'a', 'c']", "say": "set drops the duplicates but has no order you can rely on, so sort it. dict.fromkeys keeps the first-seen order.", "mark": ["set(words)", "dict.fromkeys(words)"]},
  {"name": "union and intersection", "code": "a = {1, 2, 3}\nb = {2, 3, 4}\nprint(a | b)\nprint(a & b)", "result": "{1, 2, 3, 4}\n{2, 3}", "say": "| keeps what is in either set. & keeps what is in both.", "mark": ["a | b", "a & b"]},
  {"name": "difference", "code": "a = {1, 2, 3}\nb = {2, 3, 4}\nprint(a - b)\nprint(b - a)\nprint(a ^ b)", "result": "{1}\n{4}\n{1, 4}", "say": "a - b keeps what is only in a, so the order of the operands matters. ^ keeps what is in exactly one of them.", "mark": ["a - b", "b - a", "a ^ b"]},
  {"name": "subset", "code": "a = {1, 2}\nb = {1, 2, 3}\nprint(a <= b, b <= a)\nprint(a.isdisjoint({7, 8}))", "result": "True False\nTrue", "say": "<= asks whether every item of a is in b.", "mark": ["a <= b"]},
  {"name": "empty set", "code": "print(type({}), type(set()))", "result": "<class 'dict'> <class 'set'>", "say": "{} is an empty dict. An empty set is written set().", "mark": ["{}", "set()"]},
  {"name": "frozenset", "code": "key = frozenset({1, 2})\nd = {key: 'ok'}\nprint(d[frozenset({2, 1})])\ns = {1, 2}\nprint({s: 'no'})", "result": "ok\nTypeError: cannot use 'set' as a dict key (unhashable type: 'set')", "say": "A frozenset cannot change, so it has a hash and can be a key. A set cannot.", "mark": ["frozenset({1, 2})", "{s: "]},
  {"name": "unhashable item", "code": "s = {[1, 2]}", "result": "TypeError: cannot use 'list' as a set element (unhashable type: 'list')", "say": "Items of a set must be hashable, like the keys of a dict.", "mark": ["{[1, 2]}"]},
];
