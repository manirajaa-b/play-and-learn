import { useEffect, useRef, useState } from 'react';
import { Confetti } from '../components/Confetti';
import { TopBar } from '../components/TopBar';
import { memoryDeck, type MemoryCard, type MemoryTheme } from '../lib/generators';
import { addStar } from '../lib/progress';
import { praise, say } from '../lib/speech';

const THEMES: { id: MemoryTheme; label: string; emoji: string; tip: string }[] = [
  { id: 'animals', label: 'Animals', emoji: '🐶', tip: 'Find the matching animals!' },
  { id: 'letters', label: 'Big & small', emoji: '🔤', tip: 'Match the big letter with the small letter!' },
  { id: 'numbers', label: 'Numbers & dots', emoji: '🔢', tip: 'Match the number with the dots!' },
];
const LEVELS = [
  { pairs: 3, label: 'Easy' },
  { pairs: 6, label: 'Medium' },
  { pairs: 8, label: 'Hard' },
];

export function Memory() {
  const [theme, setTheme] = useState<MemoryTheme>('animals');
  const [pairs, setPairs] = useState(3);
  const [game, setGame] = useState(0); // 0 = setup screen

  if (!game)
    return (
      <>
        <TopBar title="Memory" back="" />
        <div className="setup">
          <h2>Pick cards</h2>
          <div className="row center wrap">
            {THEMES.map((t) => (
              <button key={t.id} className={`chip ${theme === t.id ? 'on' : ''}`} onClick={() => (setTheme(t.id), say(t.label))}>
                {t.emoji} {t.label}
              </button>
            ))}
          </div>
          <h2>How many?</h2>
          <div className="row center wrap">
            {LEVELS.map((l) => (
              <button key={l.pairs} className={`chip ${pairs === l.pairs ? 'on' : ''}`} onClick={() => (setPairs(l.pairs), say(l.label))}>
                {l.label} ({l.pairs * 2})
              </button>
            ))}
          </div>
          <button className="btn big" onClick={() => setGame(1)}>▶️ Play</button>
        </div>
      </>
    );
  return <Board key={game} theme={theme} pairs={pairs} onAgain={() => setGame((g) => g + 1)} onMenu={() => setGame(0)} />;
}

function Board({ theme, pairs, onAgain, onMenu }: { theme: MemoryTheme; pairs: number; onAgain: () => void; onMenu: () => void }) {
  const [deck] = useState(() => memoryDeck(theme, pairs));
  const [open, setOpen] = useState<MemoryCard[]>([]);
  const [matched, setMatched] = useState<string[]>([]);
  const [fire, setFire] = useState(0);
  const busy = useRef(false);
  const won = matched.length === pairs;

  useEffect(() => void say(THEMES.find((t) => t.id === theme)!.tip), [theme]);

  const flip = (c: MemoryCard) => {
    if (busy.current || open.some((o) => o.id === c.id) || matched.includes(c.key)) return;
    say(c.say);
    const next = [...open, c];
    setOpen(next);
    if (next.length < 2) return;
    busy.current = true;
    const [a, b] = next;
    if (a.key === b.key) {
      setTimeout(() => {
        const m = [...matched, a.key];
        setMatched(m);
        setOpen([]);
        busy.current = false;
        setFire((f) => f + 1);
        addStar();
        if (m.length === pairs) say(`You found them all! ${praise()}`);
        else say(praise());
      }, 600);
    } else {
      setTimeout(() => {
        setOpen([]);
        busy.current = false;
      }, 1100);
    }
  };

  const cols = pairs <= 3 ? 3 : 4;
  const rows = Math.ceil((pairs * 2) / cols);
  // Fit the whole board on screen (no scrolling) in landscape and portrait.
  const maxWidth = `min(760px, calc((100dvh - 200px) / ${rows} * 0.75 * ${cols}))`;
  return (
    <>
      <TopBar title="Memory" back="" />
      <Confetti fire={fire} big={won} />
      <div className="memory" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)`, maxWidth }}>
        {deck.map((c) => {
          const up = matched.includes(c.key) || open.some((o) => o.id === c.id);
          return (
            <button
              key={c.id}
              className={`card ${up ? 'up' : ''} ${matched.includes(c.key) ? 'matched' : ''}`}
              onClick={() => flip(c)}
              aria-label={up ? c.say : 'Hidden card'}
            >
              <span className="card-inner">
                <span className="card-back">❓</span>
                <span className={`card-front ${c.face.startsWith('●') ? 'dots' : ''}`}>{c.face}</span>
              </span>
            </button>
          );
        })}
      </div>
      {won && (
        <div className="row center">
          <button className="btn big" onClick={onAgain}>🔁 Play again</button>
          <button className="btn big alt" onClick={onMenu}>🃏 New cards</button>
        </div>
      )}
    </>
  );
}
