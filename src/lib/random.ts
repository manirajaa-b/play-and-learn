export type Rng = () => number;

export const randInt = (min: number, max: number, rng: Rng = Math.random) =>
  Math.floor(rng() * (max - min + 1)) + min;

export const pick = <T>(arr: readonly T[], rng: Rng = Math.random): T =>
  arr[Math.floor(rng() * arr.length)];

export function shuffle<T>(arr: readonly T[], rng: Rng = Math.random): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** `count` distinct items from `pool` that always include `answer`, shuffled. */
export function optionsFrom<T>(
  answer: T,
  pool: readonly T[],
  count: number,
  rng: Rng = Math.random,
  same: (a: T, b: T) => boolean = Object.is,
): T[] {
  const distractors = shuffle(pool.filter((p) => !same(p, answer)), rng).slice(0, count - 1);
  return shuffle([answer, ...distractors], rng);
}

/** Numeric options near the answer, within [min, max]. */
export function numberOptions(answer: number, min: number, max: number, count = 3, rng: Rng = Math.random): number[] {
  const near: number[] = [];
  for (let d = 1; near.length < 6 && d <= max - min; d++) {
    if (answer - d >= min) near.push(answer - d);
    if (answer + d <= max) near.push(answer + d);
  }
  return optionsFrom(answer, near, count, rng);
}
