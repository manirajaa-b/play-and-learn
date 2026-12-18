/**
 * Still (non-moving) dreamy sky behind every screen: powder-blue sky, fluffy clouds,
 * little birds flying, and sage hills with tiny flowers and birds sitting on the grass.
 * No sun: kept soft and calm. Most details sit toward the middle so they still show
 * on an upright (portrait) iPad.
 */
function Cloud({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill="#fbfcfe" opacity="0.9">
      <ellipse cx="0" cy="20" rx="90" ry="26" />
      <circle cx="-38" cy="8" r="30" />
      <circle cx="4" cy="-6" r="42" />
      <circle cx="46" cy="10" r="28" />
    </g>
  );
}

/** A little round bird flying, wing up. `flip` makes it face left. */
export function FlyingBird({ x, y, s = 1, flip = false, body = '#a9bdd8' }: { x: number; y: number; s?: number; flip?: boolean; body?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s * 1.3 : s * 1.3} ${s * 1.3})`}>
      {/* far wing, round body, tiny tail, big raised near wing, eye, beak */}
      <path d="M-2 -2 Q-10 -18 -18 -14 Q-12 -6 -4 2 Z" fill={body} opacity="0.7" />
      <path d="M-10 4 Q-16 2 -17 7 Q-13 9 -9 8 Z" fill={body} />
      <circle cx="0" cy="3" r="10" fill={body} />
      <path d="M-4 2 Q-2 -20 12 -20 Q8 -8 4 3 Z" fill="#eef3fa" stroke={body} strokeWidth="1" />
      <circle cx="5" cy="0" r="1.7" fill="#4d5870" />
      <path d="M9.5 2 L14 3.5 L9.5 5 Z" fill="#e8c9a0" />
    </g>
  );
}

/** A little round bird sitting on the grass. */
function SittingBird({ x, y, s = 1, flip = false, body = '#b7abd6' }: { x: number; y: number; s?: number; flip?: boolean; body?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <path d="M-3 9 L-3 14 M3 9 L3 14" stroke="#8f8a9e" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M-12 -2 L-20 -7 L-18 3 Z" fill={body} />
      <ellipse cx="0" cy="0" rx="12" ry="10" fill={body} />
      <ellipse cx="-2" cy="1" rx="6" ry="5" fill="#ece6f6" />
      <circle cx="6" cy="-4" r="1.6" fill="#4d5870" />
      <path d="M11 -4 L15.5 -2.5 L11 -1 Z" fill="#e8c9a0" />
    </g>
  );
}

/** A tiny five-petal flower on a short stem. */
function Flower({ x, y, s = 1, petal = '#e6def4' }: { x: number; y: number; s?: number; petal?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M0 0 L0 14" stroke="#9db896" strokeWidth="2" strokeLinecap="round" />
      <ellipse cx="4" cy="10" rx="3.5" ry="1.8" fill="#9db896" transform="rotate(-30 4 10)" />
      {[0, 72, 144, 216, 288].map((a) => (
        <circle key={a} cx={4.2 * Math.sin((a * Math.PI) / 180)} cy={-4.2 * Math.cos((a * Math.PI) / 180)} r="3.4" fill={petal} />
      ))}
      <circle cx="0" cy="0" r="2.4" fill="#f2e3b3" />
    </g>
  );
}

const FLOWERS: [number, number, number, string][] = [
  // x, y, size, petal colour (lilac, cloud white, powder blue, soft butter)
  [120, 838, 1.1, '#e6def4'], [260, 852, 0.9, '#f7f8fc'], [395, 832, 1, '#d6e4f4'],
  [470, 866, 1.2, '#f4ebcd'], [545, 842, 0.9, '#e6def4'], [640, 872, 1, '#f7f8fc'],
  [700, 838, 1.1, '#d6e4f4'], [790, 868, 0.9, '#e6def4'], [868, 846, 1.2, '#f4ebcd'],
  [955, 874, 1, '#f7f8fc'], [1030, 842, 0.9, '#e6def4'], [1140, 860, 1.1, '#d6e4f4'],
  [1290, 836, 1, '#f4ebcd'], [1370, 866, 0.9, '#f7f8fc'],
];

export function SkyBackground() {
  return (
    <svg className="sky" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="sky-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#bcd5ee" />
          <stop offset="0.5" stopColor="#d5e4f3" />
          <stop offset="0.85" stopColor="#e6e1f2" />
          <stop offset="1" stopColor="#ebe6f3" />
        </linearGradient>
      </defs>
      <rect width="1440" height="900" fill="url(#sky-fill)" />
      <Cloud x={260} y={170} s={1.1} />
      <Cloud x={540} y={105} s={0.75} />
      <Cloud x={960} y={140} s={0.95} />
      <Cloud x={820} y={330} s={0.9} />
      <Cloud x={1200} y={250} s={0.85} />
      <Cloud x={450} y={520} s={0.7} />

      <FlyingBird x={650} y={215} />
      <FlyingBird x={700} y={190} s={0.8} body="#b9b0da" />
      <FlyingBird x={1010} y={420} s={0.75} flip />
      <FlyingBird x={430} y={330} s={0.7} flip body="#b9b0da" />
      {/* Lower in the sky, so they still show below the menu tiles. */}
      <FlyingBird x={560} y={690} s={0.85} />
      <FlyingBird x={600} y={672} s={0.65} body="#b9b0da" />
      <FlyingBird x={930} y={720} s={0.7} flip />

      <path d="M0 820 C240 770 420 800 640 815 C880 832 1100 780 1440 805 L1440 900 L0 900 Z" fill="#d9e5d4" />
      <path d="M0 860 C300 835 560 870 820 858 C1080 846 1260 872 1440 860 L1440 900 L0 900 Z" fill="#cbdcc6" />

      {FLOWERS.map(([x, y, s, c]) => <Flower key={x} x={x} y={y} s={s} petal={c} />)}

      <SittingBird x={590} y={850} />
      <SittingBird x={612} y={856} s={0.8} flip body="#a9bdd8" />
      <SittingBird x={915} y={842} s={0.9} flip />
      <SittingBird x={300} y={830} s={0.85} body="#a9bdd8" />
    </svg>
  );
}
