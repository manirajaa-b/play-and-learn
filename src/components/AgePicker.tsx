import { useState } from 'react';
import { AGES } from '../lib/generators';
import { setAge, useSettings } from '../lib/progress';

/**
 * Small "Age 4" button on the home screen. Tapping it shows 3 4 5 6 7;
 * every game then adjusts to the chosen age. Saved on this device only.
 */
export function AgePicker() {
  const { age } = useSettings();
  const [open, setOpen] = useState(false);
  if (!open)
    return (
      <button className="age-btn" onClick={() => setOpen(true)} aria-label={`Age ${age}. Change age`}>
        🎂 Age {age}
      </button>
    );
  return (
    <div className="age-picker" role="group" aria-label="How old is your child?">
      <span className="age-q">How old?</span>
      {AGES.map((a) => (
        <button
          key={a}
          className={`age-choice ${a === age ? 'on' : ''}`}
          onClick={() => (setAge(a), setOpen(false))}
          aria-pressed={a === age}
        >
          {a}
        </button>
      ))}
    </div>
  );
}
