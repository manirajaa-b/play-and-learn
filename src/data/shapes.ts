export const SHAPES = ['circle', 'square', 'triangle', 'star', 'heart', 'rectangle', 'oval', 'diamond'] as const;
export type ShapeName = (typeof SHAPES)[number];

export const COLOURS = {
  red: '#e63946',
  blue: '#277da1',
  yellow: '#ffd60a',
  green: '#43aa8b',
  orange: '#f8961e',
  purple: '#7b2cbf',
  pink: '#ff70a6',
  brown: '#8d5524',
} as const;
export type ColourName = keyof typeof COLOURS;
export const COLOUR_NAMES = Object.keys(COLOURS) as ColourName[];
