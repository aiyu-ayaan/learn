// Results from real runs with go 1.22.2.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'Rect',
    code: 'type Areaer interface { Area() float64 }\n\ntype Rect struct{ W, H float64 }\nfunc (r Rect) Area() float64 { return r.W * r.H }\n\nvar a Areaer = Rect{3, 4}\nfmt.Println(a.Area())',
    mark: ['Area() float64'],
    title: 'Rect satisfies Areaer',
    result: '12',
    say: 'Rect never mentions Areaer. Because Rect has Area() float64, it satisfies Areaer automatically.',
  },
  {
    name: 'Circle',
    code: 'type Circle struct{ R float64 }\nfunc (c Circle) Area() float64 { return math.Pi * c.R * c.R }\n\nvar a Areaer = Circle{2}\nfmt.Printf("%.2f\\n", a.Area())',
    mark: ['Area() float64'],
    title: 'Circle satisfies Areaer too',
    result: '12.57',
    say: 'Any type with Area() float64 works in the same Areaer variable, even if it lives in another package.',
  },
  {
    name: 'Wrong return type',
    code: 'type Square struct{ Side int }\nfunc (s Square) Area() int { return s.Side * s.Side }\n\nvar a Areaer = Square{3}',
    mark: ['Area() int'],
    title: 'Signature must match exactly',
    result: 'cannot use Square{…} (value of type Square) as Areaer value in variable declaration: Square does not implement Areaer (wrong type for method Area)\n\t\thave Area() int\n\t\twant Area() float64',
    say: 'Method names are not enough: parameter types and return types must match the interface.',
  },
];
