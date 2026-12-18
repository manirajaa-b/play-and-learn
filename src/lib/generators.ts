import { LETTERS, type Letter } from '../data/letters';
import { OPPOSITE_LEVELS, OPPOSITES, type OppositeLevel, type OppositeWord } from '../data/opposites';
import { COLOUR_NAMES, SHAPES, type ColourName, type ShapeName } from '../data/shapes';
import { PICTURE_SETS, type MemoryTheme } from '../data/memorySets';
import { THINGS, nameOf, type Thing } from '../data/things';
import { numberOptions, optionsFrom, pick, randInt, shuffle, type Rng } from './random';

/**
 * Every quiz game is 7 questions. Question 1 is the easiest and each one after
 * gets a little harder: fewer picture choices and smaller numbers first.
 * `step` is the question number counting from 0 (0 to 6).
 */
export const GAME_LENGTH = 7;
const ramp = <T>(step: number, values: readonly T[]): T => values[Math.max(0, Math.min(values.length - 1, Math.floor(step)))];

/** Ages the app is made for. The parent picks one on the home screen. */
export const AGES = [3, 4, 5, 6, 7] as const;
export type Age = (typeof AGES)[number];
export const DEFAULT_AGE: Age = 4;
export const toAge = (n: unknown): Age => (AGES.includes(n as Age) ? (n as Age) : DEFAULT_AGE);

type Steps = readonly number[];
/**
 * How hard each of the 7 questions is, for each age. Each list goes from
 * question 1 (easiest) to question 7 (hardest). Older children start harder.
 */
export const AGE_RAMP: Record<Age, {
  addMax: Steps; sumChoices: Steps; countMax: Steps; findMax: Steps; findChoices: Steps;
  letterPool: Steps; letterChoices: Steps; shapePool: Steps; shapeChoices: Steps;
  /** Added to the Opposites level's choices (younger: fewer, older: more). */
  oppositeShift: number;
  /** Memory: pairs of cards for Easy / Medium / Hard. */
  memoryPairs: readonly [number, number, number];
  /** Count 1 to N on the number pages. */
  countTo: number;
  /** Show only small letters (a) instead of both (Aa). */
  lowercaseOnly: boolean;
  /** The Opposites level that suits this age. */
  oppositeLevel: OppositeLevel;
}> = {
  3: {
    addMax: [2, 2, 3, 3, 4, 4, 5], sumChoices: [2, 2, 2, 2, 2, 3, 3], countMax: [2, 3, 3, 4, 4, 5, 5],
    findMax: [3, 4, 5, 6, 8, 10, 10], findChoices: [2, 2, 2, 2, 3, 3, 3],
    letterPool: [4, 4, 5, 5, 6, 6, 6], letterChoices: [2, 2, 2, 2, 2, 3, 3],
    shapePool: [3, 3, 4, 4, 4, 5, 5], shapeChoices: [2, 2, 2, 2, 3, 3, 3],
    oppositeShift: -1, memoryPairs: [2, 3, 4], countTo: 10, lowercaseOnly: false, oppositeLevel: 'easy',
  },
  4: {
    addMax: [3, 4, 5, 6, 7, 9, 10], sumChoices: [2, 2, 3, 3, 3, 3, 3], countMax: [3, 4, 5, 6, 7, 8, 10],
    findMax: [5, 10, 20, 30, 50, 80, 100], findChoices: [2, 3, 3, 4, 4, 4, 4],
    letterPool: [6, 6, 10, 14, 18, 26, 26], letterChoices: [2, 2, 3, 3, 3, 4, 4],
    shapePool: [4, 4, 5, 6, 8, 8, 8], shapeChoices: [2, 2, 3, 3, 4, 4, 4],
    oppositeShift: 0, memoryPairs: [3, 6, 8], countTo: 20, lowercaseOnly: false, oppositeLevel: 'easy',
  },
  5: {
    addMax: [5, 6, 7, 8, 9, 10, 10], sumChoices: [3, 3, 3, 3, 4, 4, 4], countMax: [5, 6, 8, 10, 12, 14, 15],
    findMax: [10, 20, 30, 50, 70, 90, 100], findChoices: [3, 3, 4, 4, 4, 4, 4],
    letterPool: [10, 14, 18, 22, 26, 26, 26], letterChoices: [3, 3, 3, 4, 4, 4, 4],
    shapePool: [6, 6, 7, 8, 8, 8, 8], shapeChoices: [3, 3, 3, 4, 4, 4, 4],
    oppositeShift: 0, memoryPairs: [4, 6, 8], countTo: 20, lowercaseOnly: false, oppositeLevel: 'medium',
  },
  6: {
    addMax: [5, 7, 9, 10, 12, 14, 15], sumChoices: [3, 3, 4, 4, 4, 4, 4], countMax: [8, 10, 12, 14, 16, 18, 20],
    findMax: [20, 40, 60, 80, 100, 100, 100], findChoices: [4, 4, 4, 4, 4, 4, 4],
    letterPool: [26, 26, 26, 26, 26, 26, 26], letterChoices: [3, 4, 4, 4, 4, 4, 4],
    shapePool: [8, 8, 8, 8, 8, 8, 8], shapeChoices: [3, 4, 4, 4, 4, 4, 4],
    oppositeShift: 1, memoryPairs: [6, 8, 10], countTo: 20, lowercaseOnly: true, oppositeLevel: 'hard',
  },
  7: {
    addMax: [10, 12, 14, 15, 17, 19, 20], sumChoices: [4, 4, 4, 4, 4, 4, 4], countMax: [10, 12, 14, 16, 18, 20, 20],
    findMax: [50, 70, 90, 100, 100, 100, 100], findChoices: [4, 4, 4, 4, 4, 4, 4],
    letterPool: [26, 26, 26, 26, 26, 26, 26], letterChoices: [4, 4, 4, 4, 4, 4, 4],
    shapePool: [8, 8, 8, 8, 8, 8, 8], shapeChoices: [4, 4, 4, 4, 4, 4, 4],
    oppositeShift: 1, memoryPairs: [6, 8, 10], countTo: 20, lowercaseOnly: true, oppositeLevel: 'hard',
  },
};

/** Opposites choices for each level, question 1 to 7 (before the age adjustment). */
export const OPPOSITE_RAMP: Record<OppositeLevel, Steps> = {
  easy: [2, 2, 2, 3, 3, 3, 3],
  medium: [2, 3, 3, 3, 4, 4, 4],
  hard: [3, 3, 4, 4, 4, 4, 4],
};
export const oppositeChoices = (level: OppositeLevel, step: number, age: Age = DEFAULT_AGE) =>
  Math.max(2, Math.min(4, ramp(step, OPPOSITE_RAMP[level]) + AGE_RAMP[age].oppositeShift));

/** Letters in the order children are usually taught them (clear, easy sounds first). */
export const TEACHING_ORDER = 'satpinmdgockeurhbflvwjxyzq'.split('');

export type SumRound = { a: number; b: number; op: '+' | '-'; answer: number; thing: Thing; options: number[] };

export function additionRound(max = 10, choices = 3, rng: Rng = Math.random): SumRound {
  const a = randInt(1, max - 1, rng);
  const b = randInt(1, max - a, rng);
  const answer = a + b;
  return { a, b, op: '+', answer, thing: pick(THINGS, rng), options: numberOptions(answer, 0, max, choices, rng) };
}

export function subtractionRound(max = 10, choices = 3, rng: Rng = Math.random): SumRound {
  const a = randInt(2, max, rng);
  const b = randInt(1, a - 1, rng);
  const answer = a - b;
  return { a, b, op: '-', answer, thing: pick(THINGS, rng), options: numberOptions(answer, 0, max, choices, rng) };
}

export const additionStep = (step: number, age: Age = DEFAULT_AGE) =>
  additionRound(ramp(step, AGE_RAMP[age].addMax), ramp(step, AGE_RAMP[age].sumChoices));
export const subtractionStep = (step: number, age: Age = DEFAULT_AGE) =>
  subtractionRound(ramp(step, AGE_RAMP[age].addMax), ramp(step, AGE_RAMP[age].sumChoices));

export const sumPrompt = (r: SumRound) =>
  r.op === '+'
    ? `${r.a} ${nameOf(r.thing, r.a)} and ${r.b} more. How many altogether?`
    : `${r.a} ${nameOf(r.thing, r.a)}. ${r.b} go away. How many are left?`;

export type CountRound = { answer: number; thing: Thing; options: number[] };
export function countRound(max = 10, choices = 3, rng: Rng = Math.random): CountRound {
  const answer = randInt(1, max, rng);
  return { answer, thing: pick(THINGS, rng), options: numberOptions(answer, 1, max, choices, rng) };
}
export const countStep = (step: number, age: Age = DEFAULT_AGE) =>
  countRound(ramp(step, AGE_RAMP[age].countMax), ramp(step, AGE_RAMP[age].sumChoices));

export type FindNumberRound = { answer: number; options: number[] };
export function findNumberRound(max = 20, choices = 4, rng: Rng = Math.random): FindNumberRound {
  const answer = randInt(1, max, rng);
  const pool = Array.from({ length: max }, (_, i) => i + 1);
  return { answer, options: optionsFrom(answer, pool, choices, rng) };
}
export const findNumberStep = (step: number, age: Age = DEFAULT_AGE) =>
  findNumberRound(ramp(step, AGE_RAMP[age].findMax), ramp(step, AGE_RAMP[age].findChoices));

export type LetterRound = { answer: Letter; options: Letter[] };
export function letterRound(count = 3, rng: Rng = Math.random, letters: readonly Letter[] = LETTERS): LetterRound {
  const answer = pick(letters, rng);
  // Avoid same-sounding pairs (c/k) as options together.
  const pool = letters.filter((l) => l.sound !== answer.sound);
  return { answer, options: optionsFrom(answer, pool, count, rng) };
}
export const letterStep = (step: number, age: Age = DEFAULT_AGE) => {
  const allowed = TEACHING_ORDER.slice(0, ramp(step, AGE_RAMP[age].letterPool));
  return letterRound(ramp(step, AGE_RAMP[age].letterChoices), Math.random, LETTERS.filter((l) => allowed.includes(l.letter)));
};

export type ShapeItem = { shape: ShapeName; colour: ColourName };
export type ShapeMode = 'shape' | 'colour' | 'both';
export type ShapeRound = { mode: ShapeMode; answer: ShapeItem; options: ShapeItem[] };

export function shapeRound(mode: ShapeMode, count = 4, rng: Rng = Math.random, poolSize = 8): ShapeRound {
  const shapePool = SHAPES.slice(0, poolSize);
  const colourPool = COLOUR_NAMES.slice(0, poolSize);
  const answer: ShapeItem = { shape: pick(shapePool, rng), colour: pick(colourPool, rng) };
  const options: ShapeItem[] = [answer];
  const shapes = shuffle(shapePool.filter((s) => s !== answer.shape), rng);
  const colours = shuffle(colourPool.filter((c) => c !== answer.colour), rng);
  for (let i = 0; options.length < count; i++) {
    let item: ShapeItem;
    if (mode === 'shape') item = { shape: shapes[i], colour: pick(colourPool, rng) };
    else if (mode === 'colour') item = { shape: pick(shapePool, rng), colour: colours[i] };
    // 'both': share one attribute with the answer to make the child look at both.
    else item = i % 2 === 0 ? { shape: answer.shape, colour: colours[i] } : { shape: shapes[i], colour: answer.colour };
    options.push(item);
  }
  return { mode, answer, options: shuffle(options, rng) };
}

export const shapeStep = (mode: ShapeMode, step: number, age: Age = DEFAULT_AGE) =>
  shapeRound(mode, ramp(step, AGE_RAMP[age].shapeChoices), Math.random, ramp(step, AGE_RAMP[age].shapePool));

export const shapeMatches = (mode: ShapeMode, a: ShapeItem, b: ShapeItem) =>
  mode === 'shape' ? a.shape === b.shape : mode === 'colour' ? a.colour === b.colour : a.shape === b.shape && a.colour === b.colour;

export const shapePrompt = (r: ShapeRound) =>
  r.mode === 'shape' ? `Find the ${r.answer.shape}` : r.mode === 'colour' ? `Find something ${r.answer.colour}` : `Find the ${r.answer.colour} ${r.answer.shape}`;

/** Memory deck: each card has a pair key; faces may differ (A ↔ a, 3 ↔ •••). */
export type MemoryCard = { id: number; key: string; face: string; say: string };
export type { MemoryTheme };

export function memoryDeck(theme: MemoryTheme, pairs: number, rng: Rng = Math.random): MemoryCard[] {
  let faces: [string, string, string, string][]; // key, faceA, faceB, say
  const set = PICTURE_SETS.find((s) => s.id === theme);
  if (set) {
    faces = shuffle(set.pictures, rng).slice(0, pairs).map(([e, n]) => [n, e, e, n]);
  } else {
    // Letters & numbers: about half big/small letter pairs, half number/dots pairs.
    const nLetters = Math.ceil(pairs / 2);
    const letters = shuffle(LETTERS, rng).slice(0, nLetters).map((l): [string, string, string, string] => [l.letter, l.letter.toUpperCase(), l.letter, l.letter.toUpperCase()]);
    const numbers = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], rng).slice(0, pairs - nLetters).map((n): [string, string, string, string] => [String(n), String(n), '●'.repeat(n), String(n)]);
    faces = [...letters, ...numbers];
  }
  const cards = faces.flatMap(([key, a, b, say], i) => [
    { id: i * 2, key, face: a, say },
    { id: i * 2 + 1, key, face: b, say },
  ]);
  return shuffle(cards, rng);
}

/** Opposites: show one word, the child picks its opposite. */
export type OppositeRound = { pairId: string; shown: OppositeWord; answer: OppositeWord; options: OppositeWord[] };
/** Choices on the last (hardest) question of each level, at the default age. */
export const OPPOSITE_CHOICES: Record<OppositeLevel, number> = { easy: 3, medium: 4, hard: 4 };

export function oppositeRound(level: OppositeLevel, avoidPairId?: string, rng: Rng = Math.random, step = GAME_LENGTH - 1, age: Age = DEFAULT_AGE): OppositeRound {
  const levelPairs = OPPOSITES.filter((p) => p.level === level);
  const fresh = levelPairs.filter((p) => p.id !== avoidPairId);
  const pair = pick(fresh.length ? fresh : levelPairs, rng);
  const flip = rng() < 0.5;
  const shown = flip ? pair.b : pair.a;
  const answer = flip ? pair.a : pair.b;
  // Wrong choices come from other pairs at this level or easier, never a look-alike of the answer.
  const upTo = OPPOSITE_LEVELS.slice(0, OPPOSITE_LEVELS.indexOf(level) + 1);
  const pool = OPPOSITES.filter((p) => p.id !== pair.id && upTo.includes(p.level))
    .flatMap((p) => [p.a, p.b])
    .filter((w) => !(answer.group && w.group === answer.group) && !(shown.group && w.group === shown.group));
  // Keep at most one word from each look-alike group.
  const seen = new Set<string>();
  const distinct = shuffle(pool, rng).filter((w) => !w.group || (!seen.has(w.group) && !!seen.add(w.group)));
  const options = optionsFrom(answer, distinct, oppositeChoices(level, step, age), rng);
  return { pairId: pair.id, shown, answer, options };
}

export const oppositePrompt = (r: OppositeRound) => `What's the opposite of ${r.shown.word}?`;

/**
 * Pick how many columns a memory board should have so the cards are as big as
 * possible while the whole board fits on screen (cards are 3 wide : 4 tall).
 * Returns the column count and the width of one card in px.
 */
export function memoryLayout(cards: number, width: number, height: number, gap = 12) {
  let best = { cols: Math.min(cards, 3), card: 0 };
  for (let cols = 2; cols <= cards; cols++) {
    const rows = Math.ceil(cards / cols);
    // Skip shapes that leave a mostly-empty last row.
    if (rows * cols - cards >= cols / 2 + 0.5 && rows > 1) continue;
    const byWidth = (width - gap * (cols - 1)) / cols;
    const byHeight = ((height - gap * (rows - 1)) / rows) * 0.75;
    const card = Math.min(byWidth, byHeight);
    if (card > best.card + 0.5) best = { cols, card };
  }
  return { cols: best.cols, card: Math.floor(best.card) };
}
