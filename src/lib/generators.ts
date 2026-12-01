import { LETTERS, type Letter } from '../data/letters';
import { COLOUR_NAMES, SHAPES, type ColourName, type ShapeName } from '../data/shapes';
import { THINGS, nameOf, type Thing } from '../data/things';
import { numberOptions, optionsFrom, pick, randInt, shuffle, type Rng } from './random';

export type SumRound = { a: number; b: number; op: '+' | '-'; answer: number; thing: Thing; options: number[] };

export function additionRound(max = 10, rng: Rng = Math.random): SumRound {
  const a = randInt(1, max - 1, rng);
  const b = randInt(1, max - a, rng);
  const answer = a + b;
  return { a, b, op: '+', answer, thing: pick(THINGS, rng), options: numberOptions(answer, 0, max, 3, rng) };
}

export function subtractionRound(max = 10, rng: Rng = Math.random): SumRound {
  const a = randInt(2, max, rng);
  const b = randInt(1, a - 1, rng);
  const answer = a - b;
  return { a, b, op: '-', answer, thing: pick(THINGS, rng), options: numberOptions(answer, 0, max, 3, rng) };
}

export const sumPrompt = (r: SumRound) =>
  r.op === '+'
    ? `${r.a} ${nameOf(r.thing, r.a)} and ${r.b} more. How many altogether?`
    : `${r.a} ${nameOf(r.thing, r.a)}. ${r.b} go away. How many are left?`;

export type CountRound = { answer: number; thing: Thing; options: number[] };
export function countRound(max = 10, rng: Rng = Math.random): CountRound {
  const answer = randInt(1, max, rng);
  return { answer, thing: pick(THINGS, rng), options: numberOptions(answer, 1, max, 3, rng) };
}

export type FindNumberRound = { answer: number; options: number[] };
export function findNumberRound(max = 20, rng: Rng = Math.random): FindNumberRound {
  const answer = randInt(1, max, rng);
  const pool = Array.from({ length: max }, (_, i) => i + 1);
  return { answer, options: optionsFrom(answer, pool, 4, rng) };
}

export type LetterRound = { answer: Letter; options: Letter[] };
export function letterRound(count = 3, rng: Rng = Math.random): LetterRound {
  const answer = pick(LETTERS, rng);
  // Avoid same-sounding pairs (c/k) as options together.
  const pool = LETTERS.filter((l) => l.sound !== answer.sound);
  return { answer, options: optionsFrom(answer, pool, count, rng) };
}

export type ShapeItem = { shape: ShapeName; colour: ColourName };
export type ShapeMode = 'shape' | 'colour' | 'both';
export type ShapeRound = { mode: ShapeMode; answer: ShapeItem; options: ShapeItem[] };

export function shapeRound(mode: ShapeMode, count = 4, rng: Rng = Math.random): ShapeRound {
  const answer: ShapeItem = { shape: pick(SHAPES, rng), colour: pick(COLOUR_NAMES, rng) };
  const options: ShapeItem[] = [answer];
  const shapes = shuffle(SHAPES.filter((s) => s !== answer.shape), rng);
  const colours = shuffle(COLOUR_NAMES.filter((c) => c !== answer.colour), rng);
  for (let i = 0; options.length < count; i++) {
    let item: ShapeItem;
    if (mode === 'shape') item = { shape: shapes[i], colour: pick(COLOUR_NAMES, rng) };
    else if (mode === 'colour') item = { shape: pick(SHAPES, rng), colour: colours[i] };
    // 'both': share one attribute with the answer to make the child look at both.
    else item = i % 2 === 0 ? { shape: answer.shape, colour: colours[i] } : { shape: shapes[i], colour: answer.colour };
    options.push(item);
  }
  return { mode, answer, options: shuffle(options, rng) };
}

export const shapeMatches = (mode: ShapeMode, a: ShapeItem, b: ShapeItem) =>
  mode === 'shape' ? a.shape === b.shape : mode === 'colour' ? a.colour === b.colour : a.shape === b.shape && a.colour === b.colour;

export const shapePrompt = (r: ShapeRound) =>
  r.mode === 'shape' ? `Find the ${r.answer.shape}` : r.mode === 'colour' ? `Find something ${r.answer.colour}` : `Find the ${r.answer.colour} ${r.answer.shape}`;

/** Memory deck: each card has a pair key; faces may differ (A ↔ a, 3 ↔ •••). */
export type MemoryCard = { id: number; key: string; face: string; say: string };
export type MemoryTheme = 'animals' | 'letters' | 'numbers';

export function memoryDeck(theme: MemoryTheme, pairs: number, rng: Rng = Math.random): MemoryCard[] {
  let faces: [string, string, string, string][]; // key, faceA, faceB, say
  if (theme === 'letters') {
    faces = shuffle(LETTERS, rng).slice(0, pairs).map((l) => [l.letter, l.letter.toUpperCase(), l.letter, l.letter.toUpperCase()]);
  } else if (theme === 'numbers') {
    faces = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], rng).slice(0, pairs).map((n) => [String(n), String(n), '●'.repeat(n), String(n)]);
  } else {
    const animals = [['🐶', 'dog'], ['🐱', 'cat'], ['🐰', 'rabbit'], ['🦁', 'lion'], ['🐸', 'frog'], ['🐵', 'monkey'], ['🐼', 'panda'], ['🐷', 'pig'], ['🐮', 'cow'], ['🐘', 'elephant']];
    faces = shuffle(animals, rng).slice(0, pairs).map(([e, n]) => [n, e, e, n]);
  }
  const cards = faces.flatMap(([key, a, b, say], i) => [
    { id: i * 2, key, face: a, say },
    { id: i * 2 + 1, key, face: b, say },
  ]);
  return shuffle(cards, rng);
}
