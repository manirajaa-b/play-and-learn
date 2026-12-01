export type Letter = { letter: string; sound: string; word: string; emoji: string };

/**
 * `sound` is spelled so speech synthesis says the phonic sound, not the letter name.
 * To use real recordings instead, add files to public/audio/phonics/<letter>.mp3
 * and list the letter in RECORDED_SOUNDS.
 */
export const LETTERS: Letter[] = [
  { letter: 'a', sound: 'ah', word: 'apple', emoji: '🍎' },
  { letter: 'b', sound: 'buh', word: 'ball', emoji: '⚽' },
  { letter: 'c', sound: 'kuh', word: 'cat', emoji: '🐱' },
  { letter: 'd', sound: 'duh', word: 'dog', emoji: '🐶' },
  { letter: 'e', sound: 'eh', word: 'egg', emoji: '🥚' },
  { letter: 'f', sound: 'fff', word: 'fish', emoji: '🐟' },
  { letter: 'g', sound: 'guh', word: 'goat', emoji: '🐐' },
  { letter: 'h', sound: 'huh', word: 'hat', emoji: '🎩' },
  { letter: 'i', sound: 'ih', word: 'insect', emoji: '🐞' },
  { letter: 'j', sound: 'juh', word: 'juice', emoji: '🧃' },
  { letter: 'k', sound: 'kuh', word: 'kite', emoji: '🪁' },
  { letter: 'l', sound: 'lll', word: 'lion', emoji: '🦁' },
  { letter: 'm', sound: 'mmm', word: 'monkey', emoji: '🐒' },
  { letter: 'n', sound: 'nnn', word: 'nose', emoji: '👃' },
  { letter: 'o', sound: 'aw', word: 'octopus', emoji: '🐙' },
  { letter: 'p', sound: 'puh', word: 'pig', emoji: '🐷' },
  { letter: 'q', sound: 'kwuh', word: 'queen', emoji: '👑' },
  { letter: 'r', sound: 'rrr', word: 'rabbit', emoji: '🐰' },
  { letter: 's', sound: 'sss', word: 'sun', emoji: '☀️' },
  { letter: 't', sound: 'tuh', word: 'turtle', emoji: '🐢' },
  { letter: 'u', sound: 'uh', word: 'umbrella', emoji: '☂️' },
  { letter: 'v', sound: 'vvv', word: 'violin', emoji: '🎻' },
  { letter: 'w', sound: 'wuh', word: 'watermelon', emoji: '🍉' },
  { letter: 'x', sound: 'ks', word: 'box', emoji: '📦' },
  { letter: 'y', sound: 'yuh', word: 'yo-yo', emoji: '🪀' },
  { letter: 'z', sound: 'zzz', word: 'zebra', emoji: '🦓' },
];

export const RECORDED_SOUNDS: string[] = [];

export const findLetter = (l: string) => LETTERS.find((x) => x.letter === l.toLowerCase());
