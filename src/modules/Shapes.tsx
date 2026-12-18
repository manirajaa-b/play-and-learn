import { useState } from 'react';
import { Menu } from '../components/Menu';
import { QuizRunner } from '../components/QuizRunner';
import { ShapeIcon } from '../components/ShapeIcon';
import { TopBar } from '../components/TopBar';
import { COLOUR_NAMES, COLOURS, SHAPES, type ColourName } from '../data/shapes';
import { shapeMatches, shapePrompt, shapeStep, type ShapeMode } from '../lib/generators';
import { getAge } from '../lib/progress';
import { say } from '../lib/speech';
import { go } from '../lib/useHashRoute';

const MODES: Record<string, { mode: ShapeMode; title: string }> = {
  'find-shape': { mode: 'shape', title: 'Find the Shape' },
  'find-colour': { mode: 'colour', title: 'Find the Colour' },
  'find-both': { mode: 'both', title: 'Shape + Colour' },
};

export function Shapes({ route }: { route: string[] }) {
  const [view] = route;
  if (view === 'learn') return <LearnShapes />;
  const game = MODES[view];
  if (game)
    return (
      <>
        <TopBar title={game.title} back="shapes" />
        <QuizRunner
          key={view}
          makeRound={(step: number) => {
            const r = shapeStep(game.mode, step, getAge());
            return {
              title: shapePrompt(r),
              options: r.options,
              isCorrect: (o) => shapeMatches(game.mode, o, r.answer),
            };
          }}
          renderOption={(o) => <ShapeIcon shape={o.shape} colour={o.colour} size={130} />}
          optionSpeech={(o) => (game.mode === 'shape' ? `That is a ${o.shape}` : game.mode === 'colour' ? `That is ${o.colour}` : `That is a ${o.colour} ${o.shape}`)}
          optionClass="shape-option"
          onDone={() => go('shapes')}
        />
      </>
    );
  return (
    <>
      <TopBar title="Shapes & Colours" back="" />
      <Menu
        items={[
          { label: 'Learn', emoji: '🎨', path: 'shapes/learn' },
          { label: 'Find the Shape', emoji: '🔺', path: 'shapes/find-shape' },
          { label: 'Find the Colour', emoji: '🌈', path: 'shapes/find-colour' },
          { label: 'Shape + Colour', emoji: '⭐', path: 'shapes/find-both' },
        ]}
      />
    </>
  );
}

function LearnShapes() {
  const [colour, setColour] = useState<ColourName>('blue');
  const [wiggle, setWiggle] = useState<string | null>(null);
  return (
    <>
      <TopBar title="Shapes & Colours" back="shapes" />
      <div className="palette">
        {COLOUR_NAMES.map((c) => (
          <button
            key={c}
            className={`swatch ${c === colour ? 'on' : ''}`}
            style={{ background: COLOURS[c] }}
            aria-label={c}
            onClick={() => (setColour(c), say(c))}
          />
        ))}
      </div>
      <div className="shape-grid">
        {SHAPES.map((s) => (
          <button
            key={s}
            className={`shape-tile ${wiggle === s ? 'wiggle' : ''}`}
            onClick={() => {
              setWiggle(s);
              say(`${colour} ${s}`);
              setTimeout(() => setWiggle(null), 600);
            }}
          >
            <ShapeIcon shape={s} colour={colour} size={110} />
            <span>{s}</span>
          </button>
        ))}
      </div>
    </>
  );
}
