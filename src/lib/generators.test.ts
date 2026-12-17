import { describe, expect, it } from 'vitest';
import { LETTERS, RECORDED_SOUNDS } from '../data/letters';
import {
  additionRound, countRound, oppositeRound, OPPOSITE_CHOICES, findNumberRound, letterRound, memoryDeck, shapeMatches, shapeRound, subtractionRound,
} from './generators';
import { numberOptions } from './random';
import { OPPOSITE_LEVELS, OPPOSITES } from '../data/opposites';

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
  it('find-number up to 100 stays between 1 and 100', () => {
    for (let i = 0; i < N; i++) {
      const r = findNumberRound(100);
      for (const o of r.options) {
        expect(o).toBeGreaterThanOrEqual(1);
        expect(o).toBeLessThanOrEqual(100);
      }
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

describe('opposites', () => {
  it('every word appears in only one pair', () => {
    const words = OPPOSITES.flatMap((p) => [p.a.word, p.b.word]);
    expect(uniq(words)).toBe(true);
  });
  for (const level of OPPOSITE_LEVELS) {
    it(`${level} rounds have the right number of choices including the opposite`, () => {
      for (let i = 0; i < N; i++) {
        const r = oppositeRound(level);
        const pair = OPPOSITES.find((p) => p.id === r.pairId)!;
        expect(pair.level).toBe(level);
        expect([pair.a, pair.b]).toContain(r.shown);
        expect([pair.a, pair.b]).toContain(r.answer);
        expect(r.answer).not.toBe(r.shown);
        expect(r.options).toHaveLength(OPPOSITE_CHOICES[level]);
        expect(r.options).toContain(r.answer);
        expect(r.options).not.toContain(r.shown);
        expect(uniq(r.options.map((o) => o.word))).toBe(true);
      }
    });
  }
  it('never shows a look-alike word (like small and short) as a choice', () => {
    for (let i = 0; i < N; i++) {
      const r = oppositeRound('hard');
      const groups = r.options.map((o) => o.group).filter(Boolean);
      expect(uniq(groups)).toBe(true);
      if (r.shown.group) expect(groups).not.toContain(r.shown.group);
    }
  });
  it('does not repeat the same pair twice in a row', () => {
    for (let i = 0; i < N; i++) {
      expect(oppositeRound('easy', 'big').pairId).not.toBe('big');
    }
  });
});

describe('letter sound clips', () => {
  it('every letter has a recorded sound clip', () => {
    const clips = Object.keys(import.meta.glob('/public/audio/phonics/*.mp3'));
    const longClips = Object.keys(import.meta.glob('/public/audio/phonics/long/*.mp3'));
    for (const l of LETTERS) {
      expect(RECORDED_SOUNDS).toContain(l.letter);
      expect(clips).toContain(`/public/audio/phonics/${l.letter}.mp3`);
      expect(longClips).toContain(`/public/audio/phonics/long/${l.letter}.mp3`);
    }
  });
});
