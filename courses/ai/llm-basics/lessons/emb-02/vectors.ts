// The same made-up vectors as the lesson on embeddings. "big cat" is cat with every number doubled.
export const words: Record<string, number[]> = {
  cat: [0.9, 0.8, 0.1],
  dog: [0.8, 0.9, 0.2],
  car: [0.1, 0.2, 0.9],
  'big cat': [1.8, 1.6, 0.2],
};

export const cosine = (a: number[], b: number[]) => {
  const dot = a.reduce((s, x, i) => s + x * b[i], 0);
  return dot / (Math.sqrt(a.reduce((s, x) => s + x * x, 0)) * Math.sqrt(b.reduce((s, x) => s + x * x, 0)));
};
