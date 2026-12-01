/** Opposite word pairs, each with an emoji picture. */
export type OppositeLevel = 'easy' | 'medium' | 'hard';
export type OppositeWord = {
  word: string;
  emoji: string;
  /** Words with the same group mean nearly the same thing, so they never appear as competing choices. */
  group?: string;
};
export type OppositePair = { id: string; level: OppositeLevel; a: OppositeWord; b: OppositeWord };

export const OPPOSITE_LEVELS: OppositeLevel[] = ['easy', 'medium', 'hard'];

export const OPPOSITES: OppositePair[] = [
  // Easy
  { id: 'big', level: 'easy', a: { word: 'big', emoji: '🐘', group: 'large' }, b: { word: 'small', emoji: '🐭', group: 'little' } },
  { id: 'hot', level: 'easy', a: { word: 'hot', emoji: '🔥' }, b: { word: 'cold', emoji: '❄️' } },
  { id: 'happy', level: 'easy', a: { word: 'happy', emoji: '😀' }, b: { word: 'sad', emoji: '😢' } },
  { id: 'day', level: 'easy', a: { word: 'day', emoji: '🌞' }, b: { word: 'night', emoji: '🌙' } },
  { id: 'up', level: 'easy', a: { word: 'up', emoji: '⬆️' }, b: { word: 'down', emoji: '⬇️' } },
  { id: 'fast', level: 'easy', a: { word: 'fast', emoji: '🐆' }, b: { word: 'slow', emoji: '🐢' } },
  // Medium
  { id: 'open', level: 'medium', a: { word: 'open', emoji: '📖' }, b: { word: 'closed', emoji: '📕' } },
  { id: 'tall', level: 'medium', a: { word: 'tall', emoji: '🦒', group: 'large' }, b: { word: 'short', emoji: '🐧', group: 'little' } },
  { id: 'loud', level: 'medium', a: { word: 'loud', emoji: '📢' }, b: { word: 'quiet', emoji: '🤫' } },
  { id: 'stop', level: 'medium', a: { word: 'stop', emoji: '🛑' }, b: { word: 'go', emoji: '🟢' } },
  { id: 'wet', level: 'medium', a: { word: 'wet', emoji: '💦' }, b: { word: 'dry', emoji: '🏜️' } },
  // Hard
  { id: 'heavy', level: 'hard', a: { word: 'heavy', emoji: '🏋️' }, b: { word: 'light', emoji: '🪶' } },
  { id: 'old', level: 'hard', a: { word: 'old', emoji: '👴' }, b: { word: 'young', emoji: '👶' } },
  { id: 'hard', level: 'hard', a: { word: 'hard', emoji: '🪨' }, b: { word: 'soft', emoji: '🧸' } },
  { id: 'sweet', level: 'hard', a: { word: 'sweet', emoji: '🍭' }, b: { word: 'sour', emoji: '🍋' } },
  { id: 'full', level: 'hard', a: { word: 'full', emoji: '🔋' }, b: { word: 'empty', emoji: '🪫' } },
];
