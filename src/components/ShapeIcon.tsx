import type { ReactElement } from 'react';
import { COLOURS, type ColourName, type ShapeName } from '../data/shapes';

const PATHS: Record<ShapeName, ReactElement> = {
  circle: <circle cx="50" cy="50" r="40" />,
  square: <rect x="12" y="12" width="76" height="76" rx="6" />,
  rectangle: <rect x="5" y="25" width="90" height="50" rx="6" />,
  triangle: <polygon points="50,8 94,88 6,88" strokeLinejoin="round" />,
  oval: <ellipse cx="50" cy="50" rx="45" ry="30" />,
  diamond: <polygon points="50,4 92,50 50,96 8,50" />,
  star: <polygon points="50,5 61,38 96,38 68,59 78,93 50,72 22,93 32,59 4,38 39,38" />,
  heart: <path d="M50 88 C20 66 5 50 5 32 a22 22 0 0 1 45 -6 a22 22 0 0 1 45 6 C95 50 80 66 50 88Z" />,
};

export function ShapeIcon({ shape, colour, size = 120 }: { shape: ShapeName; colour: ColourName; size?: number }) {
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} aria-label={`${colour} ${shape}`} role="img">
      <g fill={COLOURS[colour]} stroke="rgba(0,0,0,.15)" strokeWidth="3">{PATHS[shape]}</g>
    </svg>
  );
}
