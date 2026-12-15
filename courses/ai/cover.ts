import { aliased } from '../../src/lib/trace.ts';

// Two agents handed the same message list share it: a change by one is seen by both.
export default aliased({
  label: 'Shared context',
  source: `a = ['h', 'i']
b = a
b[0] = 'H'
print(a)`,
  output: `['H', 'i']`,
  pointer: 'ref',
  letter: 1,
  caveat: 'This is a simplified illustration in Python. Read a as the context of one agent and b as a second agent given the same list. A real list stores references to its items, and its header is not drawn.',
  notes: [
    'The list is made on the heap. a refers to it, like the context of one agent.',
    'b is a second name for the same list, like a second agent handed the same context. Nothing is copied.',
    'The change goes through b, but there is only one list.',
    'Printing a shows the change that b made.',
  ],
});
