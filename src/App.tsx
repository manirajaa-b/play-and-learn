import { Menu } from './components/Menu';
import { SkyBackground } from './components/SkyBackground';
import { TopBar } from './components/TopBar';
import { MODULES } from './modules/registry';
import { useHashRoute } from './lib/useHashRoute';

export default function App() {
  const [id, ...rest] = useHashRoute();
  const mod = MODULES.find((m) => m.id === id);
  return (
    <>
    <SkyBackground />
    <main className="app" key={id ?? 'home'}>
      {mod ? (
        <mod.Component route={rest} />
      ) : (
        <>
          <TopBar title="Play & Learn" />
          <p className="welcome">What shall we play today?</p>
          <Menu items={MODULES.map((m) => ({ label: m.title, emoji: m.emoji, path: m.id, }))} />
        </>
      )}
    </main>
    </>
  );
}
