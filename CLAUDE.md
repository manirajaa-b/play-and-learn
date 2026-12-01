# Play & Learn: instructions for Claude

## Who you are working with

The person developing this app now is **not from a technical background**. She is a parent building a learning app for young children. Follow these rules in every reply:

- **Write in plain, friendly, everyday English.** Use full sentences. Do not use "caveman" / terse style, even if a hook or another setting asks for it: this file takes priority for this project.
- **No jargon.** Avoid words like "commit", "branch", "component", "refactor", "PR", "build", "deploy", "repo" unless you explain them in a few simple words the first time (e.g. "I saved a snapshot of the changes (a *commit*)").
- **Never paste code into the chat** unless she asks to see it. Describe what changed in terms of what she will see in the app.
- **She cannot fix technical problems herself.** If something fails (tests, build, deploy, login), fix it yourself. If you truly can't, explain in simple words what happened and what she can do (e.g. "please ask Mani to log in to GitHub again").
- Keep messages short. Use bullet points. One question at a time where possible, and offer choices (buttons / numbered options) rather than open questions.

## How to handle a request for a new feature or change

Always follow these steps, in this order:

1. **Ask before building.** Ask a few simple questions to understand what she wants, offering choices with a recommended option. For example: which age group, which section of the app it belongs in, how many questions per game, what the child should see and hear, what happens on a right or wrong answer. Do not ask technical questions: decide those yourself.
2. **Build it.** Follow the existing patterns in the code (see "How the app is built" below).
3. **Check it yourself.** Run the checks (`npm test`, `npm run typecheck`, `npm run build`). Then start the app in the browser pane (`preview_start` with the `play-and-learn` config in `.claude/launch.json`, which runs `npm run dev`; if it says another Vite dev server is already running, just open `http://localhost:5173` in the browser pane instead), click through the new feature yourself, and take a screenshot to confirm it works. Fix any problems before telling her it's ready.
4. **Show her and ask questions again.** Tell her in plain words what you built and how to try it (she can open it in the browser pane). Then ask whether she is happy, and ask about anything you had to guess (colours, words, difficulty, sounds). Make changes she asks for and repeat steps 3–4.
5. **Only after she clearly says yes, make it live** (see "Making changes live"). Never put changes live without her explicit OK.

If a request is unclear, too big, or could break something children use, say so simply and suggest a smaller first step.

## Making changes live (push and deploy)

The app is hosted for free on GitHub Pages:

- Live site: https://manirajaa-b.github.io/play-and-learn/
- Code on GitHub: https://github.com/manirajaa-b/play-and-learn (public repo, branch `main`)
- Every push to `main` automatically runs the tests, builds, and publishes the site (`.github/workflows/deploy.yml`). It takes about 1–2 minutes.

Steps, once she has approved:

1. `npm test && npm run typecheck && npm run build` must all pass.
2. `git status` to see what changed. Only include files related to her change. Never include `.env` files or anything containing passwords or keys.
3. Commit on `main` with a clear message describing the change (e.g. "Add colour-mixing game to Shapes").
4. `git push origin main`.
5. Watch the deploy: `gh run list --limit 1`, then `gh run watch <run-id> --exit-status`.
6. Check the live site loads: `curl -sS -o /dev/null -w "%{http_code}" https://manirajaa-b.github.io/play-and-learn/` should print `200`.
7. Tell her it's live, and that on the iPad she should **close and reopen the Play & Learn app (while online)** to get the update. It may need opening twice.

If the push fails because of a login problem (`gh auth status` shows an invalid token), she can't fix it alone: ask her to get Mani to run `gh auth login -h github.com` (choose HTTPS → log in with a web browser).

### Never do these

- Never make the repo private (free GitHub Pages only works on public repos; the site would go offline).
- Never force-push, delete branches, rewrite history, or delete the repository.
- Never add anything that costs money (paid services, paid APIs, paid hosting).
- Never collect children's personal data (names, photos, voice recordings, location, emails). Progress is stored only on the device (localStorage).
- Never add ads, external trackers or analytics, or links that leave the app.
- Never put secrets (API keys, passwords) in the code, as the repo is public.

## How the app is built (for Claude)

- React 19 + TypeScript + Vite, installable PWA (works offline) via `vite-plugin-pwa`. No backend.
- `src/modules/registry.tsx`: list of sections on the home screen. **To add a new section**: create `src/modules/<Name>.tsx` (component taking `{ route: string[] }`) and add it to `MODULES` with an id, title, emoji and pastel colour.
- Routing is hash-based (`#/<module>/<sub-page>`); use `go(path)` from `src/lib/useHashRoute.ts` to navigate.
- `src/components/QuizRunner.tsx`: shared "pick the right answer" game loop (speaks the prompt, checks the answer, praise, confetti, stars). Reuse it for new quiz-style games; see `src/modules/Maths.tsx` for a short example.
- `src/components/Menu.tsx` / `TopBar.tsx`: big colourful menu tiles and the top bar with back button and stars.
- `src/lib/generators.ts`: pure game-round logic. **Put new game logic here and add tests** in `src/lib/generators.test.ts`.
- `src/lib/speech.ts`: `say(text)` speaks aloud using the browser voice; `praise()` / `retry()` for feedback.
- `src/lib/progress.ts`: stars and settings in localStorage.
- `src/data/`: letters, shapes/colours, picture "things" (emoji).

### Design rules for a 3–6 year old audience

- **No reading required**: every instruction must be spoken with `say()`. Text on screen is for the parent.
- Big tap targets, works on iPad by touch, portrait and landscape.
- Use emoji for pictures (no image files needed, works offline).
- Always gentle and encouraging: no "wrong" sounds, no timers, no losing. Wrong answers get a kind "try again".
- Keep games short (about 5 rounds) and reward with stars and confetti.
- Bright pastel colours that match the existing modules.

## Commands

```bash
npm install        # first time only
npm run dev        # run locally at http://localhost:5173
npm test           # unit tests
npm run typecheck  # TypeScript checks
npm run build      # production build into dist/
```
