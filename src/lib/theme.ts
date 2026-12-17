/**
 * Calm, gender-neutral "dreamy sky" palette used across the whole app.
 * Menu tiles and grids cycle through TILE_COLOURS so every screen feels the same.
 */
export const SKY = {
  powderBlue: '#c9dcef',
  cloudBlue: '#d6e5f4',
  cloudWhite: '#f6f8fc',
  softSun: '#f5eac8',
  sage: '#d8e5d3',
  lilac: '#e3dcf0',
};

export const TILE_COLOURS = [SKY.cloudBlue, SKY.lilac, SKY.sage, SKY.softSun, SKY.powderBlue, SKY.cloudWhite];
export const tileColour = (i: number) => TILE_COLOURS[i % TILE_COLOURS.length];
