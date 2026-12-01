import { go } from '../lib/useHashRoute';
import { toggleMute, useSettings } from '../lib/progress';
import { stopSpeech } from '../lib/speech';

export function TopBar({ title, back }: { title: string; back?: string }) {
  const { stars, muted } = useSettings();
  return (
    <header className="topbar">
      {back !== undefined ? (
        <button className="icon-btn" aria-label="Back" onClick={() => (stopSpeech(), go(back))}>⬅️</button>
      ) : (
        <span className="icon-btn placeholder" />
      )}
      <h1>{title}</h1>
      <div className="topbar-right">
        <button className="icon-btn" aria-label={muted ? 'Sound on' : 'Sound off'} onClick={toggleMute}>
          {muted ? '🔇' : '🔊'}
        </button>
        <span className="stars" aria-label={`${stars} stars`}>⭐ {stars}</span>
      </div>
    </header>
  );
}
