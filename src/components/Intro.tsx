import { useEffect, useState } from 'react';
import { getSettings, setKid, type Kid } from '../lib/progress';
import { say } from '../lib/speech';
import { FlyingBird } from './SkyBackground';

const NAME = 'Kiddly';
// Soft pastel colours for each letter of the name.
const LETTER_COLOURS = ['#8fa8d8', '#b69bd1', '#8fbf9f', '#e0b86a', '#e6a3b5', '#7fb3c9'];
const SHOW_MS = 3200;

/**
 * A short, calm welcome shown each time the app opens: the name appears
 * letter by letter, a little bird flies across, and a kind voice says hello.
 * The very first time, it also asks "Are you a boy or a girl?" and waits for an answer.
 * Otherwise, tap anywhere to skip.
 */
export function Intro({ onDone }: { onDone: () => void }) {
  const [leaving, setLeaving] = useState(false);
  const [ask] = useState(() => getSettings().kid === null);

  const finish = () => {
    setLeaving(true);
    window.setTimeout(onDone, 450);
  };

  useEffect(() => {
    if (ask) {
      const t = window.setTimeout(() => void say('Welcome to Kiddly! Are you a boy or a girl?'), 500);
      return () => window.clearTimeout(t);
    }
    const hello = window.setTimeout(() => void say('Welcome to Kiddly!'), 500);
    const fade = window.setTimeout(() => setLeaving(true), SHOW_MS);
    const done = window.setTimeout(onDone, SHOW_MS + 500);
    return () => [hello, fade, done].forEach(window.clearTimeout);
  }, [ask, onDone]);

  const choose = (kid: Exclude<Kid, null>) => {
    setKid(kid);
    void say("Hello! Let's play!");
    finish();
  };

  return (
    <div
      className={`intro ${leaving ? 'leaving' : ''}`}
      onClick={ask ? undefined : finish}
      role={ask ? 'dialog' : 'button'}
      aria-label={ask ? 'Welcome to Kiddly' : 'Start Kiddly'}
    >
      <svg className="intro-bird" viewBox="-30 -30 60 50" aria-hidden="true">
        <FlyingBird x={0} y={0} s={1} />
      </svg>
      <h1 className="intro-name" aria-label={NAME}>
        {NAME.split('').map((ch, i) => (
          <span key={i} style={{ color: LETTER_COLOURS[i % LETTER_COLOURS.length], animationDelay: `${0.25 + i * 0.15}s` }}>
            {ch}
          </span>
        ))}
      </h1>
      <p className="intro-tag">Play &amp; learn</p>
      {ask && (
        <div className="intro-ask" style={{ animationDelay: '1.6s' }}>
          <p>Are you a boy or a girl?</p>
          <div className="row">
            <button className="kid-choice boy" onClick={() => choose('boy')}><span>👦</span>Boy</button>
            <button className="kid-choice girl" onClick={() => choose('girl')}><span>👧</span>Girl</button>
          </div>
        </div>
      )}
    </div>
  );
}
