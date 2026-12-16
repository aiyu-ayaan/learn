// Results from a real run with Python 3.14.6. Each entry is [next word, times seen, times the word was seen with a next word]. Made by counting word pairs in the text of the lesson.
export const text = "the cat sat on the mat . the cat ate the fish . the dog sat on the rug .";
export const next: Record<string, [string, number, number][]> = {
 "the": [
  [
   "cat",
   2,
   6
  ],
  [
   "mat",
   1,
   6
  ],
  [
   "fish",
   1,
   6
  ],
  [
   "dog",
   1,
   6
  ],
  [
   "rug",
   1,
   6
  ]
 ],
 "cat": [
  [
   "sat",
   1,
   2
  ],
  [
   "ate",
   1,
   2
  ]
 ],
 "sat": [
  [
   "on",
   2,
   2
  ]
 ],
 "on": [
  [
   "the",
   2,
   2
  ]
 ],
 "mat": [
  [
   ".",
   1,
   1
  ]
 ],
 ".": [
  [
   "the",
   2,
   2
  ]
 ],
 "ate": [
  [
   "the",
   1,
   1
  ]
 ],
 "fish": [
  [
   ".",
   1,
   1
  ]
 ],
 "dog": [
  [
   "sat",
   1,
   1
  ]
 ],
 "rug": [
  [
   ".",
   1,
   1
  ]
 ]
};
