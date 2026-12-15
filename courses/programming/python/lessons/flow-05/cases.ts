import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  { "name": "List", "code": "words = ['ada', 'bob', 'cy']\nprint([w.upper() for w in words])", "result": "['ADA', 'BOB', 'CY']", "say": "Read it as: for each w in words, make w.upper(). The result is a new list." },
  { "name": "With a filter", "code": "nums = [1, 2, 3, 4, 5, 6]\nprint([n for n in nums if n % 2 == 0])", "result": "[2, 4, 6]", "say": "An if at the end keeps only the items whose test is true." },
  { "name": "if and else", "code": "nums = [1, 2, 3, 4]\nprint(['even' if n % 2 == 0 else 'odd' for n in nums])", "result": "['odd', 'even', 'odd', 'even']", "say": "An if else at the front chooses a value for each item. No item is dropped." },
  { "name": "Dict", "code": "words = ['ada', 'bob', 'cy']\nprint({w: len(w) for w in words})", "result": "{'ada': 3, 'bob': 3, 'cy': 2}", "say": "Curly braces with key: value make a dict." },
  { "name": "Set", "code": "words = ['ada', 'bob', 'cy', 'ada']\nprint({len(w) for w in words})", "result": "{2, 3}", "say": "Curly braces with one value make a set. Repeats are gone." },
  { "name": "Two for", "code": "grid = [[1, 2], [3, 4]]\nprint([n for row in grid for n in row])", "result": "[1, 2, 3, 4]", "say": "Two for parts run like two loops, the first one outside. This flattens a grid." },
  { "name": "Loop order", "code": "print([(a, b) for a in 'xy' for b in (1, 2)])", "result": "[('x', 1), ('x', 2), ('y', 1), ('y', 2)]", "say": "The first for is the outer loop. a stays the same while b changes." },
  { "name": "A generator", "code": "total = sum(n * n for n in range(4))\nprint(total)\ngen = (n * n for n in range(4))\nprint(type(gen).__name__)", "result": "14\ngenerator", "say": "Round brackets make a generator: it makes items one at a time, when asked. In a call such as sum, you may leave out the extra brackets." },
  { "name": "Name after the loop", "code": "squares = [n * n for n in range(3)]\nprint(squares)\nprint(n)", "result": "[0, 1, 4]\nNameError: name 'n' is not defined", "say": "The loop name stays inside the comprehension. After it, n does not exist." },
];
