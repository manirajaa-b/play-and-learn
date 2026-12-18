/** A small xylophone picture (there is no xylophone emoji). Sized like an emoji: 1em. */
export function Xylophone() {
  const bars = ['#f2a7a7', '#f5c792', '#f1df8c', '#a9d3a1', '#9ec4e8', '#c3a9e0'];
  return (
    <svg viewBox="0 0 100 100" width="1em" height="1em" role="img" aria-label="xylophone" style={{ verticalAlign: '-0.1em' }}>
      <path d="M8 40 L92 30 M8 78 L92 66" stroke="#b0896a" strokeWidth="5" strokeLinecap="round" />
      {bars.map((c, i) => {
        const x = 12 + i * 13.5;
        const top = 30 + i * 1.6;
        const h = 54 - i * 5;
        return (
          <g key={c}>
            <rect x={x} y={top} width="11" height={h} rx="3" fill={c} stroke="rgba(0,0,0,.12)" strokeWidth="1" />
            <circle cx={x + 5.5} cy={top + 6} r="1.6" fill="#7d6a5a" />
            <circle cx={x + 5.5} cy={top + h - 6} r="1.6" fill="#7d6a5a" />
          </g>
        );
      })}
      <path d="M30 6 L52 30 M70 4 L58 28" stroke="#9a7b62" strokeWidth="3" strokeLinecap="round" />
      <circle cx="28" cy="5" r="5" fill="#e98f8f" />
      <circle cx="72" cy="3" r="5" fill="#8fb6e0" />
    </svg>
  );
}
