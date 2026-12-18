import { useEffect, useState } from 'react';
import { Confetti } from '../components/Confetti';
import { Menu } from '../components/Menu';
import { QuizRunner } from '../components/QuizRunner';
import { TopBar } from '../components/TopBar';
import { nameOf, THINGS } from '../data/things';
import { AGE_RAMP, countStep, findNumberStep } from '../lib/generators';
import { getAge } from '../lib/progress';
import { LIVELY_VOICE, say } from '../lib/speech';
import { tileColour } from '../lib/theme';
import { go } from '../lib/useHashRoute';

/** Number pages go up to 10 for age 3, and up to 20 from age 4. */
const countTo = () => AGE_RAMP[getAge()].countTo;

export function Numbers({ route }: { route: string[] }) {
  const [view, arg] = route;
  if (view === 'learn') return <NumberGrid />;
  if (view === 'n') {
    const n = Number(arg);
    if (n >= 1 && n <= countTo()) return <CountIt n={n} key={n} />;
  }
  if (view === 'howmany')
    return (
      <>
        <TopBar title="How Many?" back="numbers" />
        <QuizRunner
          makeRound={(step: number) => {
            const r = countStep(step, getAge());
            return {
              title: `How many ${r.thing.many}?`,
              rightSpeech: `${r.answer} ${nameOf(r.thing, r.answer)}!`,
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
          makeRound={(step: number) => {
            const r = findNumberStep(step, getAge());
            return {
              // The number is only spoken, not written, so the child has to recognise it.
              title: 'Find the number',
              speak: `Find number ${r.answer}`,
              rightSpeech: `${r.answer}!`,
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
  return <NumbersMenu />;
}

/** "Tap each one to count" is said only on the first counting page opened after this menu. */
let introSaid = false;

function NumbersMenu() {
  useEffect(() => void (introSaid = false), []);
  return (
    <>
      <TopBar title="Numbers" back="" />
      <Menu
        items={[
          { label: `Count 1 to ${countTo()}`, emoji: '🔢', path: 'numbers/learn' },
          { label: 'How Many?', emoji: '🍎', path: 'numbers/howmany' },
          { label: 'Find the Number', emoji: '🔍', path: 'numbers/find' },
        ]}
      />
    </>
  );
}

export function Things({ emoji, n, gone = 0 }: { emoji: string; n: number; gone?: number }) {
  return (
    <div className="things">
      {Array.from({ length: n }, (_, i) => (
        <span key={i} className={`thing ${i >= n - gone ? 'gone' : ''}`}><span className="thing-emoji">{emoji}</span></span>
      ))}
    </div>
  );
}

function NumberGrid() {
  return (
    <>
      <TopBar title="Count" back="numbers" />
      <div className="number-grid">
        {Array.from({ length: countTo() }, (_, i) => i + 1).map((n) => (
          <button
            key={n}
            className="number-tile"
            style={{ background: tileColour(n - 1) }}
            onClick={() => go(`numbers/n/${n}`)}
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
  // Wait 1 second after the page opens, then say the number once
  // (plus the "tap each one" instruction on the first page only).
  useEffect(() => {
    const t = window.setTimeout(() => {
      const first = !introSaid;
      introSaid = true;
      say(first ? `${n}! Let's count together! Tap each ${thing.one}, one by one!` : `${n}!`, LIVELY_VOICE);
    }, 1000);
    return () => clearTimeout(t);
  }, [n, thing]);

  const tap = (i: number) => {
    if (counted.includes(i)) return;
    const next = [...counted, i];
    setCounted(next);
    if (next.length === n) {
      setFire((f) => f + 1);
      say(`${n} ${nameOf(thing, n)}!`, LIVELY_VOICE);
    } else say(String(next.length), LIVELY_VOICE);
  };

  return (
    <>
      <TopBar title={`Number ${n}`} back="numbers/learn" />
      <Confetti fire={fire} />
      <div className="count-head">
        <button className="nav-arrow" disabled={n === 1} onClick={() => go(`numbers/n/${n - 1}`)} aria-label="Previous">◀</button>
        <button className="big-number" onClick={() => say(String(n))}>{n}</button>
        <button className="nav-arrow" disabled={n >= countTo()} onClick={() => go(`numbers/n/${n + 1}`)} aria-label="Next">▶</button>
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
          {n < countTo() && <button className="btn alt" onClick={() => go(`numbers/n/${n + 1}`)}>Next ▶</button>}
        </div>
      )}
    </>
  );
}
