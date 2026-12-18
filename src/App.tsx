import { useCallback, useEffect, useState } from 'react';
import { AgePicker } from './components/AgePicker';
import { Intro } from './components/Intro';
import { KidSwitch } from './components/KidSwitch';
import { useSettings } from './lib/progress';
import { Menu } from './components/Menu';
import { SkyBackground } from './components/SkyBackground';
import { TopBar } from './components/TopBar';
import { MODULES } from './modules/registry';
import { useHashRoute } from './lib/useHashRoute';

export default function App() {
  const [id, ...rest] = useHashRoute();
  const mod = MODULES.find((m) => m.id === id);
  // The welcome intro plays once each time the app is opened.
  const [intro, setIntro] = useState(true);
  const endIntro = useCallback(() => setIntro(false), []);
  // Boy / girl colours apply to the whole app.
  const { kid } = useSettings();
  useEffect(() => {
    if (kid) document.documentElement.dataset.kid = kid;
    else delete document.documentElement.dataset.kid;
  }, [kid]);
  return (
    <>
    <SkyBackground />
    {intro && <Intro onDone={endIntro} />}
    <main className="app" key={id ?? 'home'}>
      {mod ? (
        <mod.Component route={rest} />
      ) : (
        <>
          <TopBar title="Kiddly" />
          <p className="welcome">What shall we play today?</p>
          <div className="home-settings">
            <AgePicker />
            <KidSwitch />
          </div>
          <Menu items={MODULES.map((m) => ({ label: m.title, emoji: m.emoji, path: m.id, }))} />
        </>
      )}
    </main>
    </>
  );
}
