# Play & Learn

A free, ad-free learning app for young children (ages 3–6): phonics, numbers, maths, shapes & colours, and memory games.
It is a Progressive Web App (PWA): installs on iPad / Android / desktop from the browser and works offline. No App Store needed.

## Modules

| Module | Activities |
| --- | --- |
| Phonics | A–Z letters with sound + picture, finger tracing, **Sound Hunt** quiz |
| Numbers | Tap-to-count 1–20, **How Many?**, **Find the Number** |
| Maths | Adding and taking away within 10, with pictures |
| Shapes & Colours | Learn 8 shapes × 8 colours, three "find it" games |
| Memory | Card matching: animals, big/small letters, numbers ↔ dots (3 levels) |

All instructions are spoken (browser speech), so no reading is needed. Correct answers earn stars (saved on the device).

## Run locally

Requires Node.js 20+.

```bash
npm install
npm run dev        # http://localhost:5173 (also prints a network URL for the iPad on the same Wi-Fi)
npm test           # unit tests for the game logic
npm run build      # production build into dist/
npm run preview    # serve the production build (http://localhost:4173)
```

> On the iPad over Wi-Fi (plain http) the app runs fine, but "Add to Home Screen" offline mode needs HTTPS — use GitHub Pages below.

## Deploy (GitHub Pages)

1. Create a GitHub repo (e.g. `play-and-learn`) and push this project to `main`.
2. Repo **Settings → Pages → Source: GitHub Actions**.
3. Every push to `main` runs tests, builds and deploys to `https://<username>.github.io/<repo>/`.

## Install on iPad

Open the site in **Safari** → **Share** → **Add to Home Screen**. It opens full-screen and works offline. Updates arrive automatically the next time it's opened online.

## Project structure

```
src/
  modules/registry.tsx   # list of modules on the home screen — add new ones here
  modules/*.tsx          # Phonics, Numbers, Maths, Shapes, Memory
  components/            # TopBar, QuizRunner (shared quiz loop), Confetti, Menu, ShapeIcon
  lib/generators.ts      # pure game-round logic (unit tested)
  lib/speech.ts          # text-to-speech wrapper
  lib/progress.ts        # stars + settings (localStorage)
  data/                  # letters, shapes/colours, countable things
```

### Add a new module

1. Create `src/modules/MyGame.tsx` exporting a component `({ route }: { route: string[] }) => JSX`.
2. Register it in `src/modules/registry.tsx` (id, title, emoji, colour).
3. Use `QuizRunner` for any "pick the right answer" game — it handles speech, stars and confetti.

### Better phonics audio (optional)

Browser speech approximates letter sounds. For exact sounds, add recordings as `public/audio/phonics/<letter>.mp3`
and list those letters in `RECORDED_SOUNDS` in `src/data/letters.ts`.
