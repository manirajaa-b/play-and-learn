import { Menu } from '../components/Menu';
import { QuizRunner } from '../components/QuizRunner';
import { TopBar } from '../components/TopBar';
import { additionStep, subtractionStep, sumPrompt } from '../lib/generators';
import { getAge } from '../lib/progress';
import { go } from '../lib/useHashRoute';
import { Things } from './Numbers';

export function Maths({ route }: { route: string[] }) {
  const [view] = route;
  if (view === 'add' || view === 'subtract') {
    const add = view === 'add';
    return (
      <>
        <TopBar title={add ? 'Adding' : 'Subtracting'} back="maths" />
        <QuizRunner
          key={view}
          makeRound={(step: number) => {
            const r = add ? additionStep(step, getAge()) : subtractionStep(step, getAge());
            return {
              title: `${r.a} ${r.op} ${r.b} = ?`,
              speak: sumPrompt(r),
              visual: add ? (
                <div className="sum">
                  <Things emoji={r.thing.emoji} n={r.a} />
                  <span className="op">+</span>
                  <Things emoji={r.thing.emoji} n={r.b} />
                </div>
              ) : (
                <div className="sum">
                  <Things emoji={r.thing.emoji} n={r.a} gone={r.b} />
                </div>
              ),
              options: r.options,
              isCorrect: (o) => o === r.answer,
            };
          }}
          renderOption={(o) => <span className="num-option">{o}</span>}
          optionSpeech={String}
          onDone={() => go('maths')}
        />
      </>
    );
  }
  return (
    <>
      <TopBar title="Maths" back="" />
      <Menu
        items={[
          { label: 'Adding', emoji: '➕', path: 'maths/add' },
          { label: 'Subtracting', emoji: '➖', path: 'maths/subtract' },
        ]}
      />
    </>
  );
}
