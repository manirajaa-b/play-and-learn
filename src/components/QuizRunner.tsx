import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { GAME_LENGTH } from '../lib/generators';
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
  /** Builds question number `step` (0 = first, easiest; later ones are harder). */
  makeRound: (step: number) => QuizRound<T>;
  renderOption: (o: T) => ReactNode;
  /** Spoken when the option is tapped (e.g. the letter's sound). */
  optionSpeech?: (o: T) => string;
  /** Played (instead of optionSpeech) when a wrong option is tapped, before "try again". */
  optionSound?: (o: T) => Promise<void>;
  /** Questions in one game. Finishing the whole game earns one star. */
  rounds?: number;
  onDone?: () => void;
  optionClass?: string;
  /** Speaking speed and tone for this game. */
  voice?: VoiceStyle;
  /** After a right answer, wait for the child to tap a big Next button (on by default in every game). */
  waitForNext?: boolean;
  /** Add "try again" after a wrong tap (off = only say what was tapped). */
  sayRetry?: boolean;
  /** Pause (ms) before each new question is spoken, so the child can settle. */
  promptDelay?: number;
};

/** Shared "pick the right answer" loop: speak prompt, check, reward, next. */
export function QuizRunner<T>({ makeRound, renderOption, optionSpeech, optionSound, rounds = GAME_LENGTH, onDone, optionClass = '', voice, waitForNext = true, promptDelay = 0, sayRetry = true }: Props<T>) {
  const [round, setRound] = useState(() => makeRound(0));
  const [score, setScore] = useState(0);
  const [wrong, setWrong] = useState<number[]>([]);
  const [right, setRight] = useState<number | null>(null);
  const [fire, setFire] = useState(0);
  const [roundNo, setRoundNo] = useState(0);
  const [finished, setFinished] = useState(false);
  const timer = useRef<number>(0);
  const nextRef = useRef<HTMLButtonElement>(null);
  // On short screens, gently bring the Next button into view when it appears.
  useEffect(() => {
    if (right !== null) nextRef.current?.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' });
  }, [right]);

  const speakPrompt = useCallback(() => (round.play ? round.play() : void say(round.speak ?? round.title, voice)), [round, voice]);
  useEffect(() => {
    if (!promptDelay) return void speakPrompt();
    const t = window.setTimeout(speakPrompt, promptDelay);
    return () => clearTimeout(t);
  }, [speakPrompt, promptDelay]);
  useEffect(() => () => clearTimeout(timer.current), []);

  const next = (step: number) => {
    setWrong([]);
    setRight(null);
    setRound(makeRound(step));
    setRoundNo((n) => n + 1);
  };

  const advance = (s: number) => {
    if (s >= rounds) {
      // One star for finishing the whole game (not for each question).
      setFinished(true);
      setFire((f) => f + 1);
      addStar();
      say('You finished! You got a star!', voice);
    } else next(s);
  };

  const choose = (o: T, i: number) => {
    if (right !== null) return;
    if (round.isCorrect(o)) {
      setRight(i);
      setFire((f) => f + 1);
      const newScore = score + 1;
      setScore(newScore);
      say(round.rightSpeech ?? praise(), voice);
      if (!waitForNext) timer.current = window.setTimeout(() => advance(newScore), 1700);
    } else {
      setWrong((w) => [...w, i]);
      if (optionSound) void optionSound(o).then(() => { if (sayRetry) void say(retry(), voice); });
      else if (!sayRetry && optionSpeech) say(optionSpeech(o), voice);
      else say(optionSpeech ? `${optionSpeech(o)}. ${retry()}` : retry(), voice);
    }
  };

  if (finished) {
    return (
      <div className="finish">
        <Confetti fire={fire} big />
        <div className="finish-stars">⭐</div>
        <h2>You earned a star!</h2>
        <div className="row">
          <button className="btn big" onClick={() => (setScore(0), setFinished(false), next(0))}>🔁 Play again</button>
          {onDone && <button className="btn big alt" onClick={onDone}>✅ Done</button>}
        </div>
      </div>
    );
  }

  return (
    <div className="quiz">
      <Confetti fire={fire} />
      {/* Soft dots fill in as she goes, so she can see how close the end is */}
      <div className="progress-dots" aria-label={`${score} of ${rounds}`}>
        {Array.from({ length: rounds }, (_, i) => <span key={i} className={i < score ? 'on' : ''} />)}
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
        <button ref={nextRef} className="btn big alt next-btn" onClick={() => advance(score)} aria-label="Next">
          Next ➡️
        </button>
      )}
    </div>
  );
}
