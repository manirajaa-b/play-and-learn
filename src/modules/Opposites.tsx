import { useRef } from 'react';
import { Menu } from '../components/Menu';
import { QuizRunner } from '../components/QuizRunner';
import { TopBar } from '../components/TopBar';
import type { OppositeLevel, OppositeWord } from '../data/opposites';
import { oppositePrompt, oppositeRound } from '../lib/generators';
import { go } from '../lib/useHashRoute';

const LEVELS: Record<string, { level: OppositeLevel; title: string }> = {
  easy: { level: 'easy', title: 'Easy Opposites' },
  medium: { level: 'medium', title: 'Medium Opposites' },
  hard: { level: 'hard', title: 'Hard Opposites' },
};

function Word({ w, size }: { w: OppositeWord; size: number }) {
  return (
    <span className="opp-word">
      <span className="opp-emoji" style={{ fontSize: size }}>{w.emoji}</span>
      <span className="opp-label">{w.word}</span>
    </span>
  );
}

export function Opposites({ route }: { route: string[] }) {
  const [view] = route;
  const last = useRef<string | undefined>(undefined);
  const game = view ? LEVELS[view] : undefined;
  if (game) {
    return (
      <>
        <TopBar title={game.title} back="opposites" />
        <QuizRunner
          key={view}
          makeRound={() => {
            const r = oppositeRound(game.level, last.current);
            last.current = r.pairId;
            return {
              title: `Opposite of ${r.shown.word}?`,
              speak: oppositePrompt(r),
              visual: <Word w={r.shown} size={120} />,
              options: r.options,
              isCorrect: (o) => o.word === r.answer.word,
            };
          }}
          renderOption={(o) => <Word w={o} size={80} />}
          optionSpeech={(o) => `That is ${o.word}`}
          onDone={() => go('opposites')}
        />
      </>
    );
  }
  return (
    <>
      <TopBar title="Opposites" back="" />
      <Menu
        items={[
          { label: 'Easy', emoji: '🐘', path: 'opposites/easy', color: '#caffbf' },
          { label: 'Medium', emoji: '🦒', path: 'opposites/medium', color: '#fdffb6' },
          { label: 'Hard', emoji: '🪶', path: 'opposites/hard', color: '#ffc6ff' },
        ]}
      />
    </>
  );
}
