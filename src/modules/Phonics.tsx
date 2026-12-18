import { useEffect, useRef, type PointerEvent } from 'react';
import { Menu } from '../components/Menu';
import { QuizRunner } from '../components/QuizRunner';
import { TopBar } from '../components/TopBar';
import { Xylophone } from '../components/Xylophone';
import { findLetter, LETTERS, RECORDED_SOUNDS, type Letter } from '../data/letters';
import { AGE_RAMP, letterStep } from '../lib/generators';
import { getAge } from '../lib/progress';
import { playPhonic, preloadPhonics, type PhonicLength } from '../lib/phonicAudio';
import { KID_VOICE, praise, say } from '../lib/speech';
import { tileColour } from '../lib/theme';
import { go } from '../lib/useHashRoute';

/** The letter's picture: an emoji, or a drawing where no emoji exists (x = xylophone). */
const LetterPicture = ({ l }: { l: Letter }) => (l.letter === 'x' ? <Xylophone /> : <>{l.emoji}</>);

/** Big and small letter together (Aa); from age 6 just the small letter (a). */
const Aa = (l: Letter) => (AGE_RAMP[getAge()].lowercaseOnly ? l.letter : `${l.letter.toUpperCase()}${l.letter}`);

/** Just the letter's sound: the recorded clip if there is one, otherwise the voice. */
export const playPhonicOf = (l: Letter, length: PhonicLength = 'normal') =>
  RECORDED_SOUNDS.includes(l.letter) ? playPhonic(l.letter, l.sound, length) : say(l.sound, KID_VOICE);
/** Sound Hunt uses the slightly longer clips. */
const playHuntSound = (l: Letter) => playPhonicOf(l, 'long');

/** Learn letters: just the letter's sound, said twice with a short pause. */
let playing = 0; // a newer call stops an older one part-way through
export async function playSound(l: Letter) {
  const me = ++playing;
  await playPhonicOf(l);
  if (me !== playing) return;
  await new Promise((r) => setTimeout(r, 500));
  if (me !== playing) return;
  await playPhonicOf(l);
}

export function Phonics({ route }: { route: string[] }) {
  const [view, arg] = route;
  useEffect(() => {
    const all = LETTERS.map((l) => l.letter);
    preloadPhonics(all);
    preloadPhonics(all, 'long');
  }, []);
  if (view === 'learn') return <LetterGrid />;
  if (view === 'letter' && arg && findLetter(arg)) return <LetterDetail l={findLetter(arg)!} />;
  if (view === 'play')
    return (
      <>
        <TopBar title="Sound Hunt" back="phonics" />
        <QuizRunner
          makeRound={(step: number) => {
            const r = letterStep(step, getAge());
            return {
              // Only the phonic sound is spoken, once. It is not written on screen.
              title: 'Which letter?',
              speak: r.answer.sound,
              play: () => void playHuntSound(r.answer),
              rightSpeech: `${r.answer.word}!`,
              visual: <span className="hint-emoji"><LetterPicture l={r.answer} /></span>,
              options: r.options,
              isCorrect: (o) => o.letter === r.answer.letter,
            };
          }}
          renderOption={(o) => <span className="letter-option">{Aa(o)}</span>}
          optionSound={playHuntSound}
          promptDelay={2000}
          voice={KID_VOICE}
          onDone={() => go('phonics')}
        />
      </>
    );
  return (
    <>
      <TopBar title="Phonics" back="" />
      <Menu
        items={[
          { label: 'Learn letters', emoji: '🔤', path: 'phonics/learn' },
          { label: 'Sound Hunt', emoji: '🔍', path: 'phonics/play' },
        ]}
      />
    </>
  );
}

function LetterGrid() {
  return (
    <>
      <TopBar title="Letters" back="phonics" />
      <div className="letter-grid">
        {LETTERS.map((l, i) => (
          <button
            key={l.letter}
            className="letter-tile"
            style={{ background: tileColour(i) }}
            onClick={() => go(`phonics/letter/${l.letter}`)}
          >
            {Aa(l)}
          </button>
        ))}
      </div>
    </>
  );
}

function LetterDetail({ l }: { l: Letter }) {
  const idx = LETTERS.indexOf(l);
  const prev = LETTERS[(idx + 25) % 26];
  const next = LETTERS[(idx + 1) % 26];
  useEffect(() => {
    // Wait 2 seconds after the page opens before saying the sound.
    const t = window.setTimeout(() => void playSound(l), 2000);
    return () => clearTimeout(t);
  }, [l]);
  return (
    <>
      <TopBar title={`Letter ${l.letter.toUpperCase()}`} back="phonics/learn" />
      <div className="letter-detail">
        <button className="nav-arrow" aria-label="Previous letter" onClick={() => go(`phonics/letter/${prev.letter}`)}>◀</button>
        <div className="letter-card">
          <button className="big-letter" onClick={() => playSound(l)}>{Aa(l)}</button>
          <button className="word-card" onClick={() => say(l.word, KID_VOICE)}>
            <span className="word-emoji"><LetterPicture l={l} /></span>
            <span className="word-text"><b>{l.word[0]}</b>{l.word.slice(1)}</span>
          </button>
        </div>
        <button className="nav-arrow" aria-label="Next letter" onClick={() => go(`phonics/letter/${next.letter}`)}>▶</button>
      </div>
      <TracePad letter={l.letter} key={l.letter} />
    </>
  );
}

/** Finger-tracing over a faint letter. Kept forgiving: no accuracy scoring. */
function TracePad({ letter }: { letter: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const ink = useRef(0);

  const ctx = () => ref.current!.getContext('2d')!;
  const setup = () => {
    const c = ref.current!;
    const dpr = window.devicePixelRatio || 1;
    const { width, height } = c.getBoundingClientRect();
    c.width = width * dpr;
    c.height = height * dpr;
    const g = ctx();
    g.scale(dpr, dpr);
    g.clearRect(0, 0, width, height);
    g.fillStyle = 'rgba(0,0,0,0.08)';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = `700 ${height * 0.8}px ui-rounded, "Arial Rounded MT Bold", system-ui, sans-serif`;
    g.fillText(letter.toUpperCase(), width * 0.3, height * 0.55);
    g.fillText(letter, width * 0.72, height * 0.55);
    g.lineWidth = 18;
    g.lineCap = 'round';
    g.lineJoin = 'round';
    g.strokeStyle = '#8a7cc0';
    ink.current = 0;
  };
  useEffect(setup, [letter]);

  const pos = (e: PointerEvent) => {
    const r = ref.current!.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top] as const;
  };

  return (
    <section className="trace">
      <p className="trace-title">✍️ Trace with your finger</p>
      <canvas
        ref={ref}
        className="trace-canvas"
        onPointerDown={(e) => {
          drawing.current = true;
          ref.current!.setPointerCapture(e.pointerId);
          const [x, y] = pos(e);
          ctx().beginPath();
          ctx().moveTo(x, y);
        }}
        onPointerMove={(e) => {
          if (!drawing.current) return;
          const [x, y] = pos(e);
          ctx().lineTo(x, y);
          ctx().stroke();
          ink.current++;
        }}
        onPointerUp={() => (drawing.current = false)}
        onPointerCancel={() => (drawing.current = false)}
      />
      <div className="row">
        <button className="btn" onClick={setup}>🧽 Clear</button>
        <button
          className="btn alt"
          onClick={() => {
            if (ink.current < 15) return void say(`Trace the letter ${letter.toUpperCase()} with your finger`, KID_VOICE);
            say(praise(), KID_VOICE);
            setup();
          }}
        >
          ✅ Done
        </button>
      </div>
    </section>
  );
}
