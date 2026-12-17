import { describe, expect, it } from 'vitest';
import { voiceScore } from './speech';

const best = (names: [string, string][]) =>
  names.map(([name, lang]) => ({ name, lang })).sort((a, b) => voiceScore(b) - voiceScore(a))[0].name;

describe('voice choice', () => {
  it('prefers a premium or enhanced natural voice over a basic one', () => {
    expect(best([['Samantha', 'en-US'], ['Ava (Premium)', 'en-US'], ['Fred', 'en-US']])).toBe('Ava (Premium)');
    expect(best([['Samantha', 'en-US'], ['Zoe (Enhanced)', 'en-US']])).toBe('Zoe (Enhanced)');
  });
  it('prefers a friendly voice over novelty voices, and never picks a non-English voice', () => {
    expect(best([['Bad News', 'en-US'], ['Samantha', 'en-US'], ['Amélie (Premium)', 'fr-CA']])).toBe('Samantha');
  });
});
