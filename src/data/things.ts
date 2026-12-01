/** Countable things for numbers and maths. */
export const THINGS = [
  { emoji: '🍎', one: 'apple', many: 'apples' },
  { emoji: '⭐', one: 'star', many: 'stars' },
  { emoji: '🐥', one: 'chick', many: 'chicks' },
  { emoji: '🍓', one: 'strawberry', many: 'strawberries' },
  { emoji: '🚗', one: 'car', many: 'cars' },
  { emoji: '🎈', one: 'balloon', many: 'balloons' },
  { emoji: '🐟', one: 'fish', many: 'fish' },
  { emoji: '🌸', one: 'flower', many: 'flowers' },
  { emoji: '🍪', one: 'cookie', many: 'cookies' },
  { emoji: '🦋', one: 'butterfly', many: 'butterflies' },
] as const;
export type Thing = (typeof THINGS)[number];
export const nameOf = (t: Thing, n: number) => (n === 1 ? t.one : t.many);

export const ANIMALS = [
  { emoji: '🐶', name: 'dog' }, { emoji: '🐱', name: 'cat' }, { emoji: '🐰', name: 'rabbit' },
  { emoji: '🦁', name: 'lion' }, { emoji: '🐸', name: 'frog' }, { emoji: '🐵', name: 'monkey' },
  { emoji: '🐼', name: 'panda' }, { emoji: '🐷', name: 'pig' }, { emoji: '🐮', name: 'cow' },
  { emoji: '🐘', name: 'elephant' }, { emoji: '🦒', name: 'giraffe' }, { emoji: '🐧', name: 'penguin' },
];

const WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten',
  'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];
export const numberWord = (n: number) => WORDS[n] ?? String(n);
