/** Still (non-moving) dreamy sky behind every screen: powder-blue sky, soft sun, clouds, tiny birds, sage hills. */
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

function Bird({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <path
      d="M0 0 q7 -7 14 0 q7 -7 14 0"
      transform={`translate(${x} ${y}) scale(${s})`}
      fill="none"
      stroke="#8e9cb4"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  );
}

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
        <radialGradient id="sun-glow">
          <stop offset="0" stopColor="#fbf0cc" stopOpacity="0.9" />
          <stop offset="1" stopColor="#fbf0cc" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="1440" height="900" fill="url(#sky-fill)" />
      {/* Kept toward the middle so they still show on an upright (portrait) iPad. */}
      <circle cx="990" cy="150" r="190" fill="url(#sun-glow)" />
      <circle cx="990" cy="150" r="58" fill="#f8eab9" />
      <Cloud x={260} y={170} s={1.1} />
      <Cloud x={540} y={105} s={0.75} />
      <Cloud x={820} y={330} s={0.9} />
      <Cloud x={1200} y={250} s={0.85} />
      <Cloud x={450} y={520} s={0.7} />
      <Bird x={640} y={215} />
      <Bird x={680} y={195} s={0.8} />
      <Bird x={710} y={228} s={0.65} />
      <path d="M0 820 C240 770 420 800 640 815 C880 832 1100 780 1440 805 L1440 900 L0 900 Z" fill="#d9e5d4" />
      <path d="M0 860 C300 835 560 870 820 858 C1080 846 1260 872 1440 860 L1440 900 L0 900 Z" fill="#cbdcc6" />
    </svg>
  );
}
