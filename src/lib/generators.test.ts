import { describe, expect, it } from 'vitest';
import {
  additionRound, countRound, findNumberRound, letterRound, memoryDeck, shapeMatches, shapeRound, subtractionRound,
} from './generators';
import { numberOptions } from './random';

const N = 500;
const uniq = <T>(a: T[]) => new Set(a.map((x) => JSON.stringify(x))).size === a.length;

describe('maths rounds', () => {
  it('addition stays within 10 and includes the answer', () => {
    for (let i = 0; i < N; i++) {
      const r = additionRound();
      expect(r.a).toBeGreaterThan(0);
      expect(r.b).toBeGreaterThan(0);
      expect(r.answer).toBe(r.a + r.b);
      expect(r.answer).toBeLessThanOrEqual(10);
      expect(r.options).toContain(r.answer);
      expect(r.options).toHaveLength(3);
      expect(uniq(r.options)).toBe(true);
    }
  });
  it('subtraction never goes below 1', () => {
    for (let i = 0; i < N; i++) {
      const r = subtractionRound();
      expect(r.answer).toBe(r.a - r.b);
      expect(r.answer).toBeGreaterThanOrEqual(1);
      expect(r.options).toContain(r.answer);
      expect(uniq(r.options)).toBe(true);
    }
  });
});

describe('number rounds', () => {
  it('count options are 1..max, distinct, include answer', () => {
    for (let i = 0; i < N; i++) {
      const r = countRound(10);
      expect(r.options).toContain(r.answer);
      r.options.forEach((o) => expect(o).toBeGreaterThanOrEqual(1));
      r.options.forEach((o) => expect(o).toBeLessThanOrEqual(10));
      expect(uniq(r.options)).toBe(true);
    }
  });
  it('find-number gives 4 distinct options', () => {
    for (let i = 0; i < N; i++) {
      const r = findNumberRound();
      expect(r.options).toHaveLength(4);
      expect(uniq(r.options)).toBe(true);
      expect(r.options).toContain(r.answer);
    }
  });
  it('numberOptions handles edges', () => {
    expect(numberOptions(1, 1, 2, 3)).toHaveLength(2);
    expect(numberOptions(10, 0, 10, 3)).toContain(10);
  });
});

describe('letter rounds', () => {
  it('only one option has the target sound', () => {
    for (let i = 0; i < N; i++) {
      const r = letterRound();
      expect(r.options.filter((o) => o.sound === r.answer.sound)).toHaveLength(1);
    }
  });
});

describe('shape rounds', () => {
  for (const mode of ['shape', 'colour', 'both'] as const) {
    it(`exactly one correct option in ${mode} mode`, () => {
      for (let i = 0; i < N; i++) {
        const r = shapeRound(mode);
        expect(r.options).toHaveLength(4);
        expect(r.options.filter((o) => shapeMatches(mode, o, r.answer))).toHaveLength(1);
      }
    });
  }
});

describe('memory deck', () => {
  for (const theme of ['animals', 'letters', 'numbers'] as const) {
    it(`${theme}: every key appears exactly twice`, () => {
      const deck = memoryDeck(theme, 6);
      expect(deck).toHaveLength(12);
      const counts = new Map<string, number>();
      deck.forEach((c) => counts.set(c.key, (counts.get(c.key) ?? 0) + 1));
      expect([...counts.values()].every((v) => v === 2)).toBe(true);
    });
  }
});
