import { getSettings, type Kid } from './progress';

/**
 * Calm "dreamy sky" palette used across the whole app.
 * Menu tiles and grids cycle through the tile colours so every screen feels the same.
 * Girls get soft blush / lilac tiles, boys soft blue / sage tiles (still calm pastels);
 * before the child chooses, the neutral sky colours are used.
 */
export const SKY = {
  powderBlue: '#c9dcef',
  cloudBlue: '#d6e5f4',
  cloudWhite: '#f6f8fc',
  softSun: '#f5eac8',
  sage: '#d8e5d3',
  lilac: '#e3dcf0',
};

export const TILE_COLOURS: Record<'none' | 'girl' | 'boy', string[]> = {
  none: [SKY.cloudBlue, SKY.lilac, SKY.sage, SKY.softSun, SKY.powderBlue, SKY.cloudWhite],
  girl: ['#f6dde6', '#e8def4', '#fbe6d8', '#dff0e6', '#f3d9ec', '#f8f0e4'],
  boy: ['#d4e5f6', '#d9eadb', '#f3e8c8', '#d3e9ea', '#dde2f5', '#eef3f8'],
};
export const tileColour = (i: number, kid: Kid = getSettings().kid) => {
  const list = TILE_COLOURS[kid ?? 'none'];
  return list[i % list.length];
};
