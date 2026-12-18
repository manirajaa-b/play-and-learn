import { setKid, useSettings } from '../lib/progress';

/** Small "👧 Girl" / "👦 Boy" button on the home screen: tap to switch. */
export function KidSwitch() {
  const { kid } = useSettings();
  const next = kid === 'girl' ? 'boy' : 'girl';
  return (
    <button className="age-btn" onClick={() => setKid(next)} aria-label={`Change to ${next}`}>
      {kid === 'girl' ? '👧 Girl' : kid === 'boy' ? '👦 Boy' : '👦👧 Boy or girl?'}
    </button>
  );
}
