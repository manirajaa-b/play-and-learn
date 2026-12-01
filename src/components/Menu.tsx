import { go } from '../lib/useHashRoute';
import { say } from '../lib/speech';

export type MenuItem = { label: string; emoji: string; path: string; color: string; speak?: string };

export function Menu({ items }: { items: MenuItem[] }) {
  return (
    <nav className="menu">
      {items.map((m) => (
        <button
          key={m.path}
          className="tile"
          style={{ background: m.color }}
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
