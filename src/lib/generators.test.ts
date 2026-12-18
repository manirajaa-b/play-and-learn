import { describe, expect, it } from 'vitest';
import { LETTERS, RECORDED_SOUNDS } from '../data/letters';
import { MEMORY_THEMES, PICTURE_SETS, THEME_ORDER } from '../data/memorySets';
import {
  additionRound, countRound, oppositeRound, OPPOSITE_CHOICES, findNumberRound, letterRound, memoryDeck, memoryLayout, GAME_LENGTH, AGE_RAMP, AGES, OPPOSITE_RAMP, oppositeChoices, toAge, TEACHING_ORDER, additionStep, subtractionStep, countStep, findNumberStep, letterStep, shapeStep, shapeMatches, shapeRound, subtractionRound,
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
  for (const theme of MEMORY_THEMES.map((m) => m.id)) {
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

describe('memoryLayout', () => {
  it('uses fewer, wider rows on a sideways phone', () => {
    const { cols } = memoryLayout(16, 800, 260);
    expect(cols).toBe(8);
  });
  it('uses a tall grid on an upright phone', () => {
    const { cols } = memoryLayout(16, 340, 640);
    expect(cols).toBe(4);
  });
  it('always fits the board inside the space', () => {
    for (const n of [6, 12, 16]) {
      for (const [w, h] of [[340, 640], [800, 260], [740, 860], [990, 620], [1200, 760]]) {
        const { cols, card } = memoryLayout(n, w, h);
        const rows = Math.ceil(n / cols);
        expect(cols * card + 12 * (cols - 1)).toBeLessThanOrEqual(w);
        expect(rows * (card / 0.75) + 12 * (rows - 1)).toBeLessThanOrEqual(h + 1);
        expect(card).toBeGreaterThan(40);
      }
    }
  });
});

describe('7 questions, easy to harder', () => {
  it('every game is 7 questions, and never gets easier later in the game', () => {
    expect(GAME_LENGTH).toBe(7);
    for (const age of AGES) {
      const r = AGE_RAMP[age];
      for (const list of [r.addMax, r.sumChoices, r.countMax, r.findMax, r.findChoices, r.letterPool, r.letterChoices, r.shapePool, r.shapeChoices]) {
        expect(list).toHaveLength(GAME_LENGTH);
        for (let i = 1; i < list.length; i++) expect(list[i]).toBeGreaterThanOrEqual(list[i - 1]);
      }
    }
    for (const list of Object.values(OPPOSITE_RAMP)) expect(list).toHaveLength(GAME_LENGTH);
  });
  it('first questions are easy: 2 choices and small numbers', () => {
    for (let i = 0; i < N; i++) {
      const add = additionStep(0);
      expect(add.answer).toBeLessThanOrEqual(3);
      expect(add.options).toHaveLength(2);
      expect(add.options).toContain(add.answer);
      const sub = subtractionStep(0);
      expect(sub.a).toBeLessThanOrEqual(3);
      expect(sub.options).toContain(sub.answer);
      const c = countStep(0);
      expect(c.answer).toBeLessThanOrEqual(3);
      expect(c.options).toHaveLength(2);
      expect(findNumberStep(0).answer).toBeLessThanOrEqual(5);
      expect(findNumberStep(0).options).toHaveLength(2);
      const l = letterStep(0);
      expect(l.options).toHaveLength(2);
      expect(TEACHING_ORDER.slice(0, 6)).toContain(l.answer.letter);
      expect(shapeStep('shape', 0).options).toHaveLength(2);
      expect(oppositeRound('easy', undefined, Math.random, 0).options).toHaveLength(2);
    }
  });
  it('last questions are harder: more choices and bigger numbers', () => {
    for (let i = 0; i < N; i++) {
      expect(findNumberStep(6).options).toHaveLength(4);
      expect(letterStep(6).options).toHaveLength(4);
      expect(shapeStep('both', 6).options).toHaveLength(4);
      const add = additionStep(6);
      expect(add.answer).toBeLessThanOrEqual(10);
      expect(add.options).toHaveLength(3);
      expect(oppositeRound('hard', undefined, Math.random, 6).options).toHaveLength(4);
    }
  });
  it('every question in a game always includes the right answer', () => {
    for (let step = 0; step < GAME_LENGTH; step++) {
      for (let i = 0; i < 50; i++) {
        const s = shapeStep('both', step);
        expect(s.options.filter((o) => shapeMatches('both', o, s.answer))).toHaveLength(1);
        const l = letterStep(step);
        expect(l.options.map((o) => o.letter)).toContain(l.answer.letter);
        const f = findNumberStep(step);
        expect(new Set(f.options).size).toBe(f.options.length);
      }
    }
  });
});

describe('ages 3 to 7', () => {
  it('older children never get easier questions than younger ones', () => {
    for (let i = 1; i < AGES.length; i++) {
      const young = AGE_RAMP[AGES[i - 1]];
      const old = AGE_RAMP[AGES[i]];
      for (const k of ['addMax', 'sumChoices', 'countMax', 'findMax', 'findChoices', 'letterPool', 'letterChoices', 'shapePool', 'shapeChoices'] as const) {
        young[k].forEach((v, step) => expect(old[k][step]).toBeGreaterThanOrEqual(v));
      }
    }
  });
  it('age 3 is gentle: tiny numbers, 2 choices, a few easy letters', () => {
    for (let i = 0; i < N; i++) {
      for (let step = 0; step < GAME_LENGTH; step++) {
        expect(additionStep(step, 3).answer).toBeLessThanOrEqual(5);
        expect(countStep(step, 3).answer).toBeLessThanOrEqual(5);
        expect(findNumberStep(step, 3).answer).toBeLessThanOrEqual(10);
        expect(TEACHING_ORDER.slice(0, 6)).toContain(letterStep(step, 3).answer.letter);
      }
      expect(additionStep(0, 3).options).toHaveLength(2);
      expect(letterStep(0, 3).options).toHaveLength(2);
      expect(oppositeRound('easy', undefined, Math.random, 0, 3).options).toHaveLength(2);
    }
  });
  it('age 7 is a real challenge: sums to 20, 4 choices', () => {
    for (let i = 0; i < N; i++) {
      const add = additionStep(6, 7);
      expect(add.answer).toBeLessThanOrEqual(20);
      expect(add.options).toHaveLength(4);
      expect(add.options).toContain(add.answer);
      const sub = subtractionStep(6, 7);
      expect(sub.options).toContain(sub.answer);
      expect(findNumberStep(0, 7).options).toHaveLength(4);
      expect(oppositeRound('easy', undefined, Math.random, 0, 7).options).toHaveLength(3);
    }
  });
  it('every age and every question always includes the right answer', () => {
    for (const age of AGES) {
      for (let step = 0; step < GAME_LENGTH; step++) {
        for (let i = 0; i < 30; i++) {
          for (const r of [additionStep(step, age), subtractionStep(step, age)]) {
            expect(r.options).toContain(r.answer);
            expect(new Set(r.options).size).toBe(r.options.length);
          }
          const c = countStep(step, age);
          expect(c.options).toContain(c.answer);
          const f = findNumberStep(step, age);
          expect(f.options).toContain(f.answer);
          const l = letterStep(step, age);
          expect(l.options.map((o) => o.letter)).toContain(l.answer.letter);
          const s = shapeStep('both', step, age);
          expect(s.options.filter((o) => shapeMatches('both', o, s.answer))).toHaveLength(1);
          for (const level of OPPOSITE_LEVELS) {
            const o = oppositeRound(level, undefined, Math.random, step, age);
            expect(o.options).toHaveLength(oppositeChoices(level, step, age));
            expect(o.options).toContain(o.answer);
          }
        }
      }
    }
  });
  it('a missing or odd saved age falls back to 4', () => {
    expect(toAge(undefined)).toBe(4);
    expect(toAge(9)).toBe(4);
    expect(toAge(6)).toBe(6);
  });
  it('memory never asks for more pairs than there are pictures', () => {
    for (const age of AGES) for (const pairs of AGE_RAMP[age].memoryPairs) {
      for (const theme of MEMORY_THEMES.map((m) => m.id)) expect(memoryDeck(theme, pairs)).toHaveLength(pairs * 2);
    }
  });
});

describe('memory card sets', () => {
  it('has 7 sets, each picture set with enough different pictures for the biggest board', () => {
    expect(MEMORY_THEMES).toHaveLength(7);
    for (const set of PICTURE_SETS) {
      expect(set.pictures.length).toBeGreaterThanOrEqual(10);
      expect(new Set(set.pictures.map((p) => p[0])).size).toBe(set.pictures.length);
      expect(new Set(set.pictures.map((p) => p[1])).size).toBe(set.pictures.length);
    }
  });
  it('every set makes real pairs', () => {
    for (const { id } of MEMORY_THEMES) {
      const deck = memoryDeck(id, 6);
      const keys = deck.map((c) => c.key);
      for (const k of new Set(keys)) expect(keys.filter((x) => x === k)).toHaveLength(2);
    }
  });
  it('boys and girls both get every set, just in a different order', () => {
    const all = MEMORY_THEMES.map((m) => m.id).sort();
    for (const order of Object.values(THEME_ORDER)) expect([...order].sort()).toEqual(all);
  });
});
