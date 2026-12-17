import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { addStar } from '../lib/progress';
import { praise, retry, say, type VoiceStyle } from '../lib/speech';
import { Confetti } from './Confetti';

export type QuizRound<T> = {
  /** Text shown on screen. */
  title: string;
  /** Text spoken aloud (defaults to title). */
  speak?: string;
  visual?: ReactNode;
  /** Said after a right answer instead of praise (e.g. the picture's name). */
  rightSpeech?: string;
  /** Plays the prompt instead of speaking it (e.g. a recorded sound). */
  play?: () => void;
  options: T[];
  isCorrect: (o: T) => boolean;
};

type Props<T> = {
  makeRound: () => QuizRound<T>;
  renderOption: (o: T) => ReactNode;
  /** Spoken when the option is tapped (e.g. the letter's sound). */
  optionSpeech?: (o: T) => string;
  /** Played (instead of optionSpeech) when a wrong option is tapped, before "try again". */
  optionSound?: (o: T) => Promise<void>;
  rounds?: number;
  /** Right answers needed for each star (e.g. 15 rounds with 3 per star = 5 stars). */
  perStar?: number;
  onDone?: () => void;
  optionClass?: string;
  /** Speaking speed and tone for this game. */
  voice?: VoiceStyle;
  /** After a right answer, wait for the child to tap a big Next button (on by default in every game). */
  waitForNext?: boolean;
  /** Pause (ms) before each new question is spoken, so the child can settle. */
  promptDelay?: number;
};

/** Shared "pick the right answer" loop: speak prompt, check, reward, next. */
export function QuizRunner<T>({ makeRound, renderOption, optionSpeech, optionSound, rounds = 5, perStar = 1, onDone, optionClass = '', voice, waitForNext = true, promptDelay = 0 }: Props<T>) {
  const stars = Math.floor(rounds / perStar);
  const [round, setRound] = useState(makeRound);
  const [score, setScore] = useState(0);
  const [wrong, setWrong] = useState<number[]>([]);
  const [right, setRight] = useState<number | null>(null);
  const [fire, setFire] = useState(0);
  const [roundNo, setRoundNo] = useState(0);
  const [finished, setFinished] = useState(false);
  const timer = useRef<number>(0);

  const speakPrompt = useCallback(() => (round.play ? round.play() : void say(round.speak ?? round.title, voice)), [round, voice]);
  useEffect(() => {
    if (!promptDelay) return void speakPrompt();
    const t = window.setTimeout(speakPrompt, promptDelay);
    return () => clearTimeout(t);
  }, [speakPrompt, promptDelay]);
  useEffect(() => () => clearTimeout(timer.current), []);

  const next = () => {
    setWrong([]);
    setRight(null);
    setRound(makeRound());
    setRoundNo((n) => n + 1);
  };

  const advance = (s: number) => {
    if (s >= rounds) {
      setFinished(true);
      setFire((f) => f + 1);
      say(`You finished! You got ${stars} stars!`, voice);
    } else next();
  };

  const choose = (o: T, i: number) => {
    if (right !== null) return;
    if (round.isCorrect(o)) {
      setRight(i);
      setFire((f) => f + 1);
      const newScore = score + 1;
      if (newScore % perStar === 0) addStar();
      setScore(newScore);
      say(round.rightSpeech ?? praise(), voice);
      if (!waitForNext) timer.current = window.setTimeout(() => advance(newScore), 1700);
    } else {
      setWrong((w) => [...w, i]);
      if (optionSound) void optionSound(o).then(() => say(retry(), voice));
      else say(optionSpeech ? `${optionSpeech(o)}. ${retry()}` : retry(), voice);
    }
  };

  if (finished) {
    return (
      <div className="finish">
        <Confetti fire={fire} big />
        <div className="finish-stars">{'⭐'.repeat(stars)}</div>
        <h2>You did it!</h2>
        <div className="row">
          <button className="btn big" onClick={() => (setScore(0), setFinished(false), next())}>🔁 Play again</button>
          {onDone && <button className="btn big alt" onClick={onDone}>✅ Done</button>}
        </div>
      </div>
    );
  }

  return (
    <div className="quiz">
      <Confetti fire={fire} />
      <div className="progress-dots" aria-label={`${score} of ${rounds}`}>
        {Array.from({ length: stars }, (_, i) => <span key={i} className={i < Math.floor(score / perStar) ? 'on' : ''}>⭐</span>)}
      </div>
      <button className="prompt" onClick={speakPrompt} aria-label="Hear again">
        <span>🔈</span> {round.title}
      </button>
      {round.visual && <div className="visual">{round.visual}</div>}
      <div className={`options n${round.options.length}`}>
        {round.options.map((o, i) => (
          <button
            key={`${roundNo}-${i}`}
            className={`option ${optionClass} ${wrong.includes(i) ? 'wrong' : ''} ${right === i ? 'right' : ''}`}
            onClick={() => choose(o, i)}
            disabled={wrong.includes(i)}
          >
            {renderOption(o)}
          </button>
        ))}
      </div>
      {waitForNext && right !== null && (
        <button className="btn big alt next-btn" onClick={() => advance(score)} aria-label="Next">
          Next ➡️
        </button>
      )}
    </div>
  );
}
