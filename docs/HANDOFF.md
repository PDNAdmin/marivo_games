# Handoff

State on 19 Dec 2026. Read after `CLAUDE.md`. This file holds what the other docs don't: status, decisions made in conversation, and traps.

## Where things stand
| Milestone | State |
|---|---|
| M0 audit and scaffold | Done |
| M1 rules engine | Done, with invented cards. 33 engine tests, including 500 bot games |
| M2 playable 3D board | Done. Tag `demo-fallback` |
| M3 world dressing | **Next.** Prompt is in `BUILD_PLAN.md` |
| M4 to M7 | Not started. No sound, multiplayer, avatars, QR or demo panel yet |

Work is on the branch `game/m0-scaffold`. `main` is only the website. Client demo: Monday 21 Dec 2026.

## New machine
Node 22.12+, then `git checkout game/m0-scaffold`, `npm install`, `npm run dev:game`, http://localhost:5180.

## Waiting on
- **From the client:** real Blessing Time and Wedding Wahala card text and amounts (none exist in the repo, rulebook, videos or git history); the 40-card split; copies of each Knot Key; a print-quality board file (the pictures on spaces 34, 38, 40 and 42 are pixelated, so emoji stand in).
- **From the client:** the open rules in `BOARD_NOTES.md`. What the engine does meanwhile is in `RULES_DECISIONS.md`.
- **From the team:** feedback from playing M2 on pace, camera swing and readability. It had been opened to try, with no comments yet.

## Decided in conversation
- 3D: three.js with react-three-fiber and drei. No physics library; dice are scripted to land on the engine's roll. Bloom (`@react-three/postprocessing`) arrives in M3.
- Build with placeholder cards rather than wait. They live only in `packages/engine/src/cards.placeholder.ts`, and the game labels them "Sample card". Tell the client the wording is not final.
- Game code stays off `main`, because pushing `main` should deploy marivogames.com.
- The proposal PDF is in `docs/client/`. It was pushed knowing the repo is public. Making the repo private is still advised.

## Not verified yet
- The game on a real phone. Only Chrome at phone size has been tried (about 60 fps on an Intel HD 520 laptop).
- `.vercelignore`, which should keep the game and docs out of the website deploy. Check the Vercel preview of this branch before merging to `main`.
- Game length in minutes. About 30 at normal speed with 4 players and under 10 on Fast is an estimate. For the demo use 1 opponent or Fast.

## How the client works
`LocalTransport` runs the engine, `Director` plays its events in order and updates the view, then calls `transport.ready()`. Bots and the turn clock wait for that call. The UI reads only `useGame`'s `view`, which trails the engine on purpose, so results are never shown before their animation.

## Traps
- Port 5173 is often taken by another project on the old laptop, so the game uses 5180 with `strictPort`. Check the page title before trusting a screenshot.
- To test on a phone the dashes are doubled: `npm run dev:game -- -- --host`.
- Canvas text needs its fonts loaded explicitly (`tileAtlas.ts`). The stylesheet may not have applied yet.
- In dev builds `window.marivo` is the game store. `marivo.setState({ speed: 60 })` in the console finishes a game quickly.
- `THREE.Clock` deprecation warning in the console comes from react-three-fiber, not our code.
- The rulebook PDF is images only. Use `rulebook.md`.
