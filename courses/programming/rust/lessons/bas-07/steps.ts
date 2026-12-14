// Each step is a Rust expression with the same value as the one before it.

export interface Example {
  /** `do` is the part that is worked out next. The last step has none. */
  steps: { text: string; do?: string; why: string }[];
}

export const examples: Example[] = [
  { steps: [
    { text: '2 + 3 * 4', do: '3 * 4', why: '* is stronger than +, as in mathematics.' },
    { text: '2 + 12', do: '2 + 12', why: 'Now the addition.' },
    { text: '14', why: 'With brackets, (2 + 3) * 4 is 20.' },
  ] },
  { steps: [
    { text: '20 / 2 * 5', do: '20 / 2', why: '/ and * are equally strong. Then the left one goes first.' },
    { text: '10 * 5', do: '10 * 5', why: 'Now the multiplication.' },
    { text: '50', why: 'From right to left, it would have been 2.' },
  ] },
  { steps: [
    { text: '1 + 2 == 3 && 5 < 4', do: '1 + 2', why: 'Calculations come before comparisons.' },
    { text: '3 == 3 && 5 < 4', do: '3 == 3', why: 'Comparisons come before &&.' },
    { text: 'true && 5 < 4', do: '5 < 4', why: 'The left side is true, so the right side decides.' },
    { text: 'true && false', do: 'true && false', why: '&& needs true on both sides.' },
    { text: 'false', why: 'You can write this line without any brackets.' },
  ] },
  { steps: [
    { text: 'n != 0 && 10 / n > 1', do: 'n != 0', why: 'n is 0 in this example. && looks at its left side first.' },
    { text: 'false && 10 / n > 1', do: 'false && 10 / n > 1', why: 'The left side is false. Whatever stands on the right, the answer is false.' },
    { text: 'false', why: 'So 10 / 0 was never calculated, and the program did not panic.' },
  ] },
  { steps: [
    { text: '6 & 3 == 2', do: '6 & 3', why: 'In Rust, & is stronger than ==. In C it is the other way round.' },
    { text: '2 == 2', do: '2 == 2', why: '6 is 110 and 3 is 011. Only the middle bit is on in both, and that is 2.' },
    { text: 'true', why: 'When bits and comparisons meet, brackets help the reader.' },
  ] },
];
