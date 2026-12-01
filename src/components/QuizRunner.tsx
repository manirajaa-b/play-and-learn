import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { addStar } from '../lib/progress';
import { praise, retry, say } from '../lib/speech';
import { Confetti } from './Confetti';

export type QuizRound<T> = {
  /** Text shown on screen. */
  title: string;
  /** Text spoken aloud (defaults to title). */
  speak?: string;
  visual?: ReactNode;
  options: T[];
  isCorrect: (o: T) => boolean;
};

type Props<T> = {
  makeRound: () => QuizRound<T>;
  renderOption: (o: T) => ReactNode;
  /** Spoken when the option is tapped (e.g. the letter's sound). */
  optionSpeech?: (o: T) => string;
  rounds?: number;
  onDone?: () => void;
  optionClass?: string;
};

/** Shared "pick the right answer" loop: speak prompt, check, reward, next. */
export function QuizRunner<T>({ makeRound, renderOption, optionSpeech, rounds = 5, onDone, optionClass = '' }: Props<T>) {
  const [round, setRound] = useState(makeRound);
  const [score, setScore] = useState(0);
  const [wrong, setWrong] = useState<number[]>([]);
  const [right, setRight] = useState<number | null>(null);
  const [fire, setFire] = useState(0);
  const [roundNo, setRoundNo] = useState(0);
  const [finished, setFinished] = useState(false);
  const timer = useRef<number>(0);

  const speakPrompt = useCallback(() => say(round.speak ?? round.title), [round]);
  useEffect(() => {
    speakPrompt();
  }, [speakPrompt]);
  useEffect(() => () => clearTimeout(timer.current), []);

  const next = () => {
    setWrong([]);
    setRight(null);
    setRound(makeRound());
    setRoundNo((n) => n + 1);
  };

  const choose = (o: T, i: number) => {
    if (right !== null) return;
    if (round.isCorrect(o)) {
      setRight(i);
      setFire((f) => f + 1);
      addStar();
      const newScore = score + 1;
      setScore(newScore);
      say(praise());
      timer.current = window.setTimeout(() => {
        if (newScore >= rounds) {
          setFinished(true);
          setFire((f) => f + 1);
          say(`You finished! You got ${rounds} stars!`);
        } else next();
      }, 1700);
    } else {
      setWrong((w) => [...w, i]);
      say(optionSpeech ? `${optionSpeech(o)}. ${retry()}` : retry());
    }
  };

  if (finished) {
    return (
      <div className="finish">
        <Confetti fire={fire} big />
        <div className="finish-stars">{'⭐'.repeat(rounds)}</div>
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
        {Array.from({ length: rounds }, (_, i) => <span key={i} className={i < score ? 'on' : ''}>⭐</span>)}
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
    </div>
  );
}
