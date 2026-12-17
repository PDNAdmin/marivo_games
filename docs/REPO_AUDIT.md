# Repo audit

17 Dec 2026, at commit `77640a0`, before the game workspace was added.

## The website
- **Static site, no framework and no build step.** One page, `index.html` (about 630 lines), `css/styles.css` (536 lines), `js/main.js` (757 lines). There was no `package.json`.
- Vendored scripts in `js/vendor/`: GSAP, ScrollTrigger, Lenis. Plain ES5-style JS in IIFEs.
- The contact form sends through EmailJS. Its browser public key is in `main.js`, which is how EmailJS is designed to work.
- 33 tracked files. The two MP4s are 27 MB of it. `media/marivo.mp4` (14 MB) is not referenced by the page.
- The FAQ says the online version is "Coming Soon".

## Hosting
- `www.marivogames.com` is served by **Vercel**, from the repo root as far as can be told from outside. The project settings were not visible.
- Assume a push to `main` deploys to production.
- The GitHub repo is **public**.

## Brand tokens (from `css/styles.css`)
- Colours: paper #F7F7F6, ink #000012, pink #EA5297, blue #00B6ED, green #75B94E, orange #F28A3D, yellow #FFCE3A, purple #352665, red #D63E43.
- Fonts: Anton (display), Quicksand (body), both local TTF.
- Look: rounded sheets and pills, no outlines, soft shadows, purple page ground.
- Stage colours match the board: pink, blue, green, orange.
- `CLAUDE.md` also lists gold, deep green and terracotta. Those are not website or board colours. Use the brand tokens for UI and stage identity, and the warm set for world lighting and materials.

## Where the game went
npm workspaces at the root, as `CLAUDE.md` proposes. No website file was changed.

| Path | What |
|---|---|
| `apps/game` | Vite, React, TypeScript, react-three-fiber, drei, zustand |
| `packages/engine` | Rules engine (only `config.ts` so far), Vitest |
| `packages/shared` | Shared types and the naira formatter, Vitest |

## Guard rails
- **No root script may be called `build`.** Vercel would run it for the website. Use `build:game`.
- `.vercelignore` keeps the workspace, docs and root `package.json` out of the website deployment, so it should build exactly as before. Check the first preview deployment before merging to `main`. When the game gets its own Vercel project, check that this file does not exclude it.
- The game imports website images and fonts by relative path instead of copying them. Moving `img/` or `fonts/` breaks the game build.
- The game dev server uses port 5180 with `strictPort`, because 5173 is often taken by other Vite projects.
