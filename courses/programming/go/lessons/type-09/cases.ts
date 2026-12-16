// Results from real runs with go 1.22.2.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'fmt.Stringer',
    code: 'type Stringer interface {\n\tString() string\n}\n\ntype Point struct{ X, Y int }\nfunc (p Point) String() string {\n\treturn fmt.Sprintf("(%d, %d)", p.X, p.Y)\n}\n\nfmt.Println(Point{3, 4})',
    mark: ['String() string'],
    title: 'One method: String() string',
    result: '(3, 4)',
    say: 'fmt.Println checks whether the value satisfies fmt.Stringer. Any type with String() string controls how it prints.',
  },
  {
    name: 'error',
    code: 'type error interface {\n\tError() string\n}\n\ntype MyErr struct{ msg string }\nfunc (e MyErr) Error() string { return e.msg }\n\nvar err error = MyErr{"bad input"}\nfmt.Println(err)',
    mark: ['Error() string'],
    title: 'One method: Error() string',
    result: 'bad input',
    say: 'Go built-in error is just a one-method interface. Any type with Error() string is an error.',
  },
  {
    name: 'io.Reader',
    code: 'type Reader interface {\n\tRead(p []byte) (n int, err error)\n}\n\nr := strings.NewReader("hello")\nb, _ := io.ReadAll(r)\nfmt.Println(string(b))',
    mark: ['Read(p []byte) (n int, err error)'],
    title: 'One method: Read',
    result: 'hello',
    say: 'Files, network connections, HTTP bodies, and strings.Reader all implement io.Reader, so io.ReadAll works on all of them.',
  },
];
