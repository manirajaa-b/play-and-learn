import { go } from '../lib/useHashRoute';
import { say } from '../lib/speech';
import { tileColour } from '../lib/theme';

/** Tile colours come from the calm sky palette, in order. */
export type MenuItem = { label: string; emoji: string; path: string; speak?: string };

export function Menu({ items }: { items: MenuItem[] }) {
  return (
    <nav className="menu">
      {items.map((m, i) => (
        <button
          key={m.path}
          className="tile"
          style={{ background: tileColour(i) }}
          onClick={() => {
            say(m.speak ?? m.label);
            go(m.path);
          }}
        >
          <span className="tile-emoji">{m.emoji}</span>
          <span className="tile-label">{m.label}</span>
        </button>
      ))}
    </nav>
  );
}
