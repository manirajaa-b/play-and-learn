/**
 * Memory card sets. Each picture set has at least 10 pictures so even the
 * biggest board (10 pairs) has enough. [emoji, spoken name]
 */
export type PictureSet = { id: string; label: string; emoji: string; tip: string; pictures: [string, string][] };

export const PICTURE_SETS: PictureSet[] = [
  {
    id: 'farm', label: 'Farm & pets', emoji: '🐶', tip: 'Find the matching animals!',
    pictures: [['🐶', 'dog'], ['🐱', 'cat'], ['🐮', 'cow'], ['🐷', 'pig'], ['🐰', 'rabbit'], ['🐔', 'chicken'],
      ['🐴', 'horse'], ['🐑', 'sheep'], ['🦆', 'duck'], ['🐐', 'goat'], ['🐭', 'mouse'], ['🐹', 'hamster']],
  },
  {
    id: 'sea', label: 'Sea animals', emoji: '🐠', tip: 'Find the matching sea animals!',
    pictures: [['🐠', 'fish'], ['🐙', 'octopus'], ['🐳', 'whale'], ['🦀', 'crab'], ['🐢', 'turtle'], ['🐬', 'dolphin'],
      ['🦈', 'shark'], ['🦭', 'seal'], ['🦐', 'shrimp'], ['🐡', 'puffer fish'], ['🦑', 'squid'], ['🦞', 'lobster']],
  },
  {
    id: 'food', label: 'Fruits & veggies', emoji: '🍎', tip: 'Find the matching fruits and vegetables!',
    pictures: [['🍎', 'apple'], ['🍌', 'banana'], ['🍓', 'strawberry'], ['🥕', 'carrot'], ['🍇', 'grapes'], ['🍉', 'watermelon'],
      ['🥦', 'broccoli'], ['🍊', 'orange'], ['🍐', 'pear'], ['🌽', 'corn'], ['🍒', 'cherries'], ['🍍', 'pineapple']],
  },
  {
    id: 'vehicles', label: 'Vehicles', emoji: '🚗', tip: 'Find the matching vehicles!',
    pictures: [['🚗', 'car'], ['🚒', 'fire engine'], ['🚀', 'rocket'], ['🚂', 'train'], ['🚁', 'helicopter'], ['🚲', 'bike'],
      ['⛵', 'boat'], ['🚜', 'tractor'], ['🚌', 'bus'], ['✈️', 'aeroplane'], ['🚓', 'police car'], ['🚑', 'ambulance']],
  },
  {
    id: 'shapes', label: 'Shapes & colours', emoji: '🔺', tip: 'Find the matching shapes!',
    pictures: [['🔴', 'red circle'], ['🟦', 'blue square'], ['🔺', 'red triangle'], ['⭐', 'yellow star'], ['💜', 'purple heart'],
      ['🟩', 'green square'], ['🟠', 'orange circle'], ['🔷', 'blue diamond'], ['🟡', 'yellow circle'], ['🟪', 'purple square'],
      ['💚', 'green heart'], ['🟤', 'brown circle']],
  },
  {
    id: 'magic', label: 'Magic & space', emoji: '🦄', tip: 'Find the matching magic pictures!',
    pictures: [['🦄', 'unicorn'], ['🌈', 'rainbow'], ['🌟', 'star'], ['🌙', 'moon'], ['🪐', 'planet'], ['🚀', 'rocket'],
      ['🧚', 'fairy'], ['🐉', 'dragon'], ['🏰', 'castle'], ['👑', 'crown'], ['☄️', 'comet'], ['🔮', 'crystal ball']],
  },
];

/** The letters-and-numbers set (A ↔ a, 3 ↔ ●●●) is built in the generator. */
export const LETTERS_NUMBERS = { id: 'abc123', label: 'Letters & numbers', emoji: '🔤', tip: 'Match the big and small letters, and the numbers with the dots!' };

export type MemoryTheme = (typeof PICTURE_SETS)[number]['id'] | typeof LETTERS_NUMBERS.id;
export const MEMORY_THEMES = [...PICTURE_SETS.map(({ id, label, emoji, tip }) => ({ id, label, emoji, tip })), LETTERS_NUMBERS];

/** Which sets show first: girls see magic first, boys see vehicles first. Everyone gets every set. */
export const THEME_ORDER: Record<'girl' | 'boy' | 'none', string[]> = {
  girl: ['magic', 'farm', 'sea', 'food', 'shapes', 'vehicles', 'abc123'],
  boy: ['vehicles', 'sea', 'farm', 'food', 'shapes', 'magic', 'abc123'],
  none: ['farm', 'sea', 'food', 'vehicles', 'shapes', 'magic', 'abc123'],
};
