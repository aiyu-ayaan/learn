// Results from real runs with Python 3.14.6. Made by the program in the lesson, which counts each word once and multiplies by how often it appears.
export const steps: { merge: [string, string] | null; seen: number; words: [string, number, string[]][] }[] = [
  {"merge": null, "seen": 0, "words": [["low", 5, ["l", "o", "w", "_"]], ["lower", 2, ["l", "o", "w", "e", "r", "_"]], ["newest", 6, ["n", "e", "w", "e", "s", "t", "_"]], ["widest", 3, ["w", "i", "d", "e", "s", "t", "_"]]]},
  {"merge": ["e", "s"], "seen": 9, "words": [["low", 5, ["l", "o", "w", "_"]], ["lower", 2, ["l", "o", "w", "e", "r", "_"]], ["newest", 6, ["n", "e", "w", "es", "t", "_"]], ["widest", 3, ["w", "i", "d", "es", "t", "_"]]]},
  {"merge": ["es", "t"], "seen": 9, "words": [["low", 5, ["l", "o", "w", "_"]], ["lower", 2, ["l", "o", "w", "e", "r", "_"]], ["newest", 6, ["n", "e", "w", "est", "_"]], ["widest", 3, ["w", "i", "d", "est", "_"]]]},
  {"merge": ["est", "_"], "seen": 9, "words": [["low", 5, ["l", "o", "w", "_"]], ["lower", 2, ["l", "o", "w", "e", "r", "_"]], ["newest", 6, ["n", "e", "w", "est_"]], ["widest", 3, ["w", "i", "d", "est_"]]]},
  {"merge": ["l", "o"], "seen": 7, "words": [["low", 5, ["lo", "w", "_"]], ["lower", 2, ["lo", "w", "e", "r", "_"]], ["newest", 6, ["n", "e", "w", "est_"]], ["widest", 3, ["w", "i", "d", "est_"]]]},
  {"merge": ["lo", "w"], "seen": 7, "words": [["low", 5, ["low", "_"]], ["lower", 2, ["low", "e", "r", "_"]], ["newest", 6, ["n", "e", "w", "est_"]], ["widest", 3, ["w", "i", "d", "est_"]]]},
  {"merge": ["n", "e"], "seen": 6, "words": [["low", 5, ["low", "_"]], ["lower", 2, ["low", "e", "r", "_"]], ["newest", 6, ["ne", "w", "est_"]], ["widest", 3, ["w", "i", "d", "est_"]]]},
  {"merge": ["ne", "w"], "seen": 6, "words": [["low", 5, ["low", "_"]], ["lower", 2, ["low", "e", "r", "_"]], ["newest", 6, ["new", "est_"]], ["widest", 3, ["w", "i", "d", "est_"]]]},
  {"merge": ["new", "est_"], "seen": 6, "words": [["low", 5, ["low", "_"]], ["lower", 2, ["low", "e", "r", "_"]], ["newest", 6, ["newest_"]], ["widest", 3, ["w", "i", "d", "est_"]]]},
  {"merge": ["low", "_"], "seen": 5, "words": [["low", 5, ["low_"]], ["lower", 2, ["low", "e", "r", "_"]], ["newest", 6, ["newest_"]], ["widest", 3, ["w", "i", "d", "est_"]]]},
  {"merge": ["w", "i"], "seen": 3, "words": [["low", 5, ["low_"]], ["lower", 2, ["low", "e", "r", "_"]], ["newest", 6, ["newest_"]], ["widest", 3, ["wi", "d", "est_"]]]}
];
