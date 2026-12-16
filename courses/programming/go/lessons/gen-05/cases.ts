// Results from real runs with go1.22.2 linux/amd64.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'Mixed types: interface',
    title: 'One slice holding Dog and Cat together',
    code: `type Greeter interface { Greet() string }

func sayAll(list []Greeter) {
	for _, g := range list {
		fmt.Println(g.Greet())
	}
}

sayAll([]Greeter{Dog{"Rex"}, Cat{"Milo"}})`,
    mark: ['[]Greeter'],
    result: `woof, Rex
meow, Milo`,
    say: 'Use an interface when one slice or variable needs to hold different concrete types at runtime.',
  },
  {
    name: 'Same type: generics',
    title: 'One function for []Dog or []Cat, without boxing',
    code: `func upperAll[T fmt.Stringer](list []T) []string {
	out := make([]string, len(list))
	for i, v := range list {
		out[i] = strings.ToUpper(v.String())
	}
	return out
}

fmt.Println(upperAll([]Dog{{"Rex"}, {"Bolt"}}))`,
    mark: ['[T fmt.Stringer](list []T)'],
    result: `[REX BOLT]`,
    say: 'Use generics when the caller passes a typed slice like []Dog and you want to avoid converting it to []fmt.Stringer.',
  },
  {
    name: 'Wrong tool: generic []any',
    title: 'Generics cannot mix types in one []T',
    code: `func sayGeneric[T interface{ Greet() string }](list []T) { ... }

sayGeneric([]any{Dog{}, Cat{}})`,
    mark: ['[]any{Dog{}, Cat{}}'],
    result: `T (type any) does not satisfy interface{Greet() string} (missing method Greet)`,
    say: 'A slice []T has one single element type T. Mixed values belong in []Greeter, not []T.',
  },
];
