import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: "var s []int",
    code: "var s []int\nfmt.Println(s == nil, len(s), cap(s))\nfmt.Printf(\"%v %#v\\n\", s, s)\nfor range s {\n\tfmt.Println(\"never\")\n}\nj, _ := json.Marshal(s)\nfmt.Println(string(j))\ns = append(s, 1)\nfmt.Println(s)",
    mark: ["var s []int"],
    title: "A nil slice",
    result: "true 0 0\n[] []int(nil)\nnull\n[1]",
    say: "A nil slice has length 0 and capacity 0, and loops, append and len all work. Three things show it: == nil, %#v, and JSON.",
  },
  {
    name: "[]int{}",
    code: "s := []int{}\nfmt.Println(s == nil, len(s), cap(s))\nfmt.Printf(\"%v %#v\\n\", s, s)\nfor range s {\n\tfmt.Println(\"never\")\n}\nj, _ := json.Marshal(s)\nfmt.Println(string(j))\ns = append(s, 1)\nfmt.Println(s)",
    mark: ["s := []int{}"],
    title: "An empty slice",
    result: "false 0 0\n[] []int{}\n[]\n[1]",
    say: "This one is not nil, but it behaves the same way for len, range and append. JSON writes [] and not null.",
  },
  {
    name: "make([]int, 0)",
    code: "s := make([]int, 0)\nfmt.Println(s == nil, len(s), cap(s))\nfmt.Printf(\"%v %#v\\n\", s, s)\nfor range s {\n\tfmt.Println(\"never\")\n}\nj, _ := json.Marshal(s)\nfmt.Println(string(j))\ns = append(s, 1)\nfmt.Println(s)",
    mark: ["s := make([]int, 0)"],
    title: "Also an empty slice",
    result: "false 0 0\n[] []int{}\n[]\n[1]",
    say: "make with length 0 gives the same result as []int{}: not nil, and written as [] in JSON.",
  },
];
