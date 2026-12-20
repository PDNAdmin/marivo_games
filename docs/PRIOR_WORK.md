# Prior work

Audit of the earlier prototype, 20 Dec 2026. It is in this repo (up to commit `47c541e`, merged to `main`), it runs, and the teaser continues from it.

| Teaser milestone | Already there | Added for the teaser |
|---|---|---|
| T1 audit and scaffold | Workspaces, `REPO_AUDIT.md`, `BOARD_NOTES.md`, `ASSETS.md`, `rulebook.md` | This file, `PLACEHOLDERS.md` |
| T2 engine | Full rules, seedable, 33 tests, 500-game simulation | `cards.json`, Quick Match rules, save check, 500 Quick Match games |
| T3 phone graybox | 3D board, dice, pieces, cards, keys, bots, HUD, end screen | Home, piece and name pick, autosave and resume, menu with restart, crash screen |

## How it fits together
`LocalTransport` runs the engine and the bots. `Director` plays the engine's events in order and updates the view, then calls `transport.ready()`. Bots and the turn clock wait for that call. The UI reads only `useGame`'s `view`, which trails the engine on purpose.

## Switched off for the teaser
- Votes on the social spaces (`socialVotes`). The code and tests stay.
- The "Fast" button shows only with `?demo=1`.

## Unconfirmed
Card text, amounts and the effects of 12 spaces: see `PLACEHOLDERS.md`. Rule defaults: see `RULES_DECISIONS.md`.

## Hero shot (Step 1 of the new plan)
Room light, shadows, glossy materials, raised rounded spaces, sharp 3D text, four real figurines as upright pictures, low follow camera, and four quality levels that step down when frames are slow (`quality.ts`).
