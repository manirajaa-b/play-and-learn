import { useEffect, useRef, useState } from 'react';
import { Confetti } from '../components/Confetti';
import { TopBar } from '../components/TopBar';
import { MEMORY_THEMES, THEME_ORDER, type MemoryTheme } from '../data/memorySets';
import { AGE_RAMP, memoryDeck, memoryLayout, type MemoryCard } from '../lib/generators';
import { getAge, getSettings } from '../lib/progress';
import { praise, say } from '../lib/speech';

/** All 7 card sets, in the order that suits the child (boy / girl / not chosen). */
const themesInOrder = () => THEME_ORDER[getSettings().kid ?? 'none'].map((id) => MEMORY_THEMES.find((t) => t.id === id)!);
const LEVELS = [
  { pairs: 3, label: 'Easy' },
  { pairs: 6, label: 'Medium' },
  { pairs: 8, label: 'Hard' },
];

function useScreenSize() {
  const read = () => ({ w: window.innerWidth, h: window.innerHeight });
  const [size, setSize] = useState(read);
  useEffect(() => {
    const on = () => setSize(read());
    window.addEventListener('resize', on);
    return () => window.removeEventListener('resize', on);
  }, []);
  return size;
}

export function Memory() {
  const themes = themesInOrder();
  const [theme, setTheme] = useState<MemoryTheme>(themes[0].id);
  // Card counts suit the chosen age (fewer cards for little ones).
  const sizes = AGE_RAMP[getAge()].memoryPairs;
  const levels = LEVELS.map((l, i) => ({ ...l, pairs: sizes[i] }));
  const [pairs, setPairs] = useState<number>(sizes[0]);
  const [game, setGame] = useState(0); // 0 = setup screen

  if (!game)
    return (
      <>
        <TopBar title="Memory" back="" />
        <div className="setup">
          <h2>Pick cards</h2>
          <div className="row center wrap">
            {themes.map((t) => (
              <button key={t.id} className={`chip ${theme === t.id ? 'on' : ''}`} onClick={() => (setTheme(t.id), say(t.label))}>
                {t.emoji} {t.label}
              </button>
            ))}
          </div>
          <h2>How many?</h2>
          <div className="row center wrap">
            {levels.map((l) => (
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

  useEffect(() => void say(MEMORY_THEMES.find((t) => t.id === theme)!.tip), [theme]);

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

  // Fit the whole board on screen (no scrolling) on phones, iPads and computers,
  // upright or sideways: pick the column count that gives the biggest cards.
  const screen = useScreenSize();
  const { cols, card } = memoryLayout(
    pairs * 2,
    Math.min(screen.w - 32, 1000),
    screen.h - (screen.h < 500 ? 96 : 140),
  );
  const maxWidth = card * cols + 12 * (cols - 1);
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
