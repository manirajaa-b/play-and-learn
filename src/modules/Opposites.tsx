import { useRef } from 'react';
import { Menu } from '../components/Menu';
import { QuizRunner } from '../components/QuizRunner';
import { TopBar } from '../components/TopBar';
import type { OppositeLevel, OppositeWord } from '../data/opposites';
import { AGE_RAMP, oppositePrompt, oppositeRound } from '../lib/generators';
import { getAge } from '../lib/progress';
import { go } from '../lib/useHashRoute';

const LEVELS: Record<string, { level: OppositeLevel; title: string; label: string; emoji: string }> = {
  easy: { level: 'easy', title: 'Easy Opposites', label: 'Easy', emoji: '🐘' },
  medium: { level: 'medium', title: 'Medium Opposites', label: 'Medium', emoji: '🦒' },
  hard: { level: 'hard', title: 'Hard Opposites', label: 'Hard', emoji: '🪶' },
};

function Word({ w, big = false }: { w: OppositeWord; big?: boolean }) {
  return (
    <span className="opp-word">
      <span className={`opp-emoji ${big ? 'big' : ''}`}>{w.emoji}</span>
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
          makeRound={(step: number) => {
            const r = oppositeRound(game.level, last.current, Math.random, step, getAge());
            last.current = r.pairId;
            return {
              title: `Opposite of ${r.shown.word}?`,
              speak: oppositePrompt(r),
              visual: <Word w={r.shown} big />,
              rightSpeech: `${r.answer.word}!`,
              options: r.options,
              isCorrect: (o) => o.word === r.answer.word,
            };
          }}
          renderOption={(o) => <Word w={o} />}
          optionSpeech={(o) => o.word}
          sayRetry={false}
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
          // The level that suits the chosen age gets a little star.
          ...(['easy', 'medium', 'hard'] as const).map((level) => ({
            label: `${LEVELS[level].label}${AGE_RAMP[getAge()].oppositeLevel === level ? ' ⭐' : ''}`,
            speak: LEVELS[level].label,
            emoji: LEVELS[level].emoji,
            path: `opposites/${level}`,
          })),
        ]}
      />
    </>
  );
}
