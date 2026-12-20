# Handoff

State on 20 Dec 2026. Read after `CLAUDE.md`. This file holds what the other docs don't: status, decisions made in conversation, and traps.

## Where things stand
| Milestone | State |
|---|---|
| T1 audit and scaffold | Done. See `PRIOR_WORK.md` |
| T2 engine and tests | Done. Quick Match rules, 39 engine tests |
| T3 phone-playable | Done |
| T4 world and look | Done. Opening, wedding world, figurines, lighting, player rail |
| T5 juice and audio | Done |
| T6 reliability, devices, deploy, `?demo=1` panel | Panel and recovery done. Online, see `RESUME.md`. **Not tried on a real phone** |
| T7 Lite fallback | Done, `?lite=1` |

The new world is behind `?world=1`. Next step, addresses and deploy command: `RESUME.md`.

Work is on the branch `game/teaser`. The tag `demo-fallback` is the old M2 build. The game was merged into `main` in PR #1, so check that marivogames.com still looks right.

## New machine
Node 22.12+, then `git checkout game/teaser`, `npm install`, `npm run dev:game`, http://localhost:5180.

## Waiting on
- **From the client:** real Blessing Time and Wedding Wahala card text and amounts (none exist in the repo, rulebook, videos or git history); the 40-card split; copies of each Knot Key; a print-quality board file (the pictures on spaces 34, 38, 40 and 42 are pixelated, so emoji stand in).
- **From the client:** the open rules in `BOARD_NOTES.md`. What the engine does meanwhile is in `RULES_DECISIONS.md`.
- **From the owner:** approval of the Quick Match rule changes in `RULES_DECISIONS.md`, and of how the cultures are shown in the world.
- **Missing files that `CLAUDE.md` points to:** `docs/brief.md`, `docs/WORLD_KIT.md`, `docs/proposal.md` (the PDF is in `docs/client/`).

## Decided in conversation
- 3D: three.js with react-three-fiber and drei. No physics library; dice are scripted to land on the engine's roll. No bloom: the outlined toon look reads well without it and costs nothing on phones.
- Build with placeholder cards rather than wait. They live only in `packages/engine/src/cards.json`, and the game labels them "Sample card". Tell the client the wording is not final.
- Game code stays off `main`, because pushing `main` should deploy marivogames.com.
- The proposal PDF is in `docs/client/`. It was pushed knowing the repo is public. Making the repo private is still advised.

## Not verified yet
- The game on a real phone. Only Chrome at phone size has been tried (about 60 fps on an Intel HD 520 laptop).
- `.vercelignore`, which should keep the game and docs out of the website deploy. Check the Vercel preview of this branch before merging to `main`.

## How the client works
`LocalTransport` runs the engine, `Director` plays its events in order and updates the view, then calls `transport.ready()`. Bots and the turn clock wait for that call. The UI reads only `useGame`'s `view`, which trails the engine on purpose, so results are never shown before their animation.

## How the world is built
`worldModels.ts` builds each zone from simple shapes with `Kit` (`kit.ts`), which merges them into one mesh plus an outline. This is the earlier board. The new board (`?board=world`) uses the models in `assets/models`, built by `tools/blender`. Everything in the opening reads one clock in `opening.ts`.

## Traps
- Textures from an SVG without a width and height fail in Chrome. Draw them to a canvas first (`Table.tsx`).
- Port 5173 is often taken by another project on the old laptop, so the game uses 5180 with `strictPort`. Check the page title before trusting a screenshot.
- To test on a phone the dashes are doubled: `npm run dev:game -- -- --host`.
- Canvas text needs its fonts loaded explicitly (`tileAtlas.ts`). The stylesheet may not have applied yet.
- In dev builds `window.marivo` is the game store. `marivo.setState({ speed: 60 })` in the console finishes a game quickly.
- `THREE.Clock` deprecation warning in the console comes from react-three-fiber, not our code.
- The rulebook PDF is images only. Use `rulebook.md`.
