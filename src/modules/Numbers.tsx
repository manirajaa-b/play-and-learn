import { useEffect, useState } from 'react';
import { Confetti } from '../components/Confetti';
import { Menu } from '../components/Menu';
import { QuizRunner } from '../components/QuizRunner';
import { TopBar } from '../components/TopBar';
import { nameOf, THINGS } from '../data/things';
import { countRound, findNumberRound } from '../lib/generators';
import { addStar } from '../lib/progress';
import { say } from '../lib/speech';
import { go } from '../lib/useHashRoute';

const MAX = 20;

export function Numbers({ route }: { route: string[] }) {
  const [view, arg] = route;
  if (view === 'learn') return <NumberGrid />;
  if (view === 'n') {
    const n = Number(arg);
    if (n >= 1 && n <= MAX) return <CountIt n={n} key={n} />;
  }
  if (view === 'howmany')
    return (
      <>
        <TopBar title="How Many?" back="numbers" />
        <QuizRunner
          makeRound={() => {
            const r = countRound(10);
            return {
              title: `How many ${r.thing.many}?`,
              speak: `Count the ${r.thing.many}. How many ${r.thing.many} are there?`,
              visual: <Things emoji={r.thing.emoji} n={r.answer} />,
              options: r.options,
              isCorrect: (o) => o === r.answer,
            };
          }}
          renderOption={(o) => <span className="num-option">{o}</span>}
          optionSpeech={String}
          onDone={() => go('numbers')}
        />
      </>
    );
  if (view === 'find')
    return (
      <>
        <TopBar title="Find the Number" back="numbers" />
        <QuizRunner
          makeRound={() => {
            const r = findNumberRound(MAX);
            return {
              title: `Find number ${r.answer}`,
              options: r.options,
              isCorrect: (o) => o === r.answer,
            };
          }}
          renderOption={(o) => <span className="num-option">{o}</span>}
          optionSpeech={String}
          onDone={() => go('numbers')}
        />
      </>
    );
  return (
    <>
      <TopBar title="Numbers" back="" />
      <Menu
        items={[
          { label: 'Count 1 to 20', emoji: '🔢', path: 'numbers/learn', color: '#ffd6a5' },
          { label: 'How Many?', emoji: '🍎', path: 'numbers/howmany', color: '#caffbf' },
          { label: 'Find the Number', emoji: '🔍', path: 'numbers/find', color: '#bdb2ff' },
        ]}
      />
    </>
  );
}

export function Things({ emoji, n, gone = 0 }: { emoji: string; n: number; gone?: number }) {
  return (
    <div className="things">
      {Array.from({ length: n }, (_, i) => (
        <span key={i} className={`thing ${i >= n - gone ? 'gone' : ''}`}>{emoji}</span>
      ))}
    </div>
  );
}

function NumberGrid() {
  return (
    <>
      <TopBar title="Count" back="numbers" />
      <div className="number-grid">
        {Array.from({ length: MAX }, (_, i) => i + 1).map((n) => (
          <button
            key={n}
            className="number-tile"
            style={{ background: `hsl(${(n * 47) % 360} 85% 85%)` }}
            onClick={() => (say(String(n)), go(`numbers/n/${n}`))}
          >
            {n}
          </button>
        ))}
      </div>
    </>
  );
}

/** Tap each object to count it aloud. */
function CountIt({ n }: { n: number }) {
  const [thing] = useState(() => THINGS[n % THINGS.length]);
  const [counted, setCounted] = useState<number[]>([]);
  const [fire, setFire] = useState(0);
  useEffect(() => void say(`${n}. Tap each ${thing.one} to count to ${n}.`), [n, thing]);

  const tap = (i: number) => {
    if (counted.includes(i)) return;
    const next = [...counted, i];
    setCounted(next);
    if (next.length === n) {
      setFire((f) => f + 1);
      addStar();
      say(`${n}! You counted ${n} ${nameOf(thing, n)}! Well done!`);
    } else say(String(next.length));
  };

  return (
    <>
      <TopBar title={`Number ${n}`} back="numbers/learn" />
      <Confetti fire={fire} />
      <div className="count-head">
        <button className="nav-arrow" disabled={n === 1} onClick={() => go(`numbers/n/${n - 1}`)} aria-label="Previous">◀</button>
        <button className="big-number" onClick={() => say(String(n))}>{n}</button>
        <button className="nav-arrow" disabled={n === MAX} onClick={() => go(`numbers/n/${n + 1}`)} aria-label="Next">▶</button>
      </div>
      <div className="count-tally">{counted.length} / {n}</div>
      <div className="things big">
        {Array.from({ length: n }, (_, i) => {
          const order = counted.indexOf(i);
          return (
            <button key={i} className={`thing tap ${order >= 0 ? 'counted' : ''}`} onClick={() => tap(i)}>
              {thing.emoji}
              {order >= 0 && <span className="badge">{order + 1}</span>}
            </button>
          );
        })}
      </div>
      {counted.length === n && (
        <div className="row center">
          <button className="btn" onClick={() => setCounted([])}>🔁 Count again</button>
          {n < MAX && <button className="btn alt" onClick={() => go(`numbers/n/${n + 1}`)}>Next ▶</button>}
        </div>
      )}
    </>
  );
}
