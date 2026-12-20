# Placeholders to replace

Edit the data files only. No code changes are needed. After editing, run `npm test`.

| What | Where | Marked | Count |
|---|---|---|---|
| Blessing Time cards | `packages/engine/src/cards.json`, `blessing` | `TODO real card` | 15 |
| Wedding Wahala cards | `packages/engine/src/cards.json`, `wahala` | `TODO real card` | 15 |
| Spaces with no printed effect: 2, 3, 6, 9, 13, 20, 24, 25, 26, 39, 40, 42 | `packages/engine/src/board.json` | `TODO real space effect` | 12 |
| Copies of each Knot Key | `packages/engine/src/config.ts` | - | - |

**To swap a card:** change `text` and `effect`, then delete its `todo`. The game shows "Sample card" on any card that still has one. Add or remove lines freely.

Card effects: `{"type":"cash","amount":50000}` (negative to pay), `collectEach` or `payEach` with an `amount`, `skipTurn`, `{"type":"moveTo","tile":0}`. Spouse and Ring cards are added by the game.

**To give a space an effect:** change its `type`, for example `"type":"pay","amount":50000` or `"type":"collectEach","amount":10000`, add the printed `instruction`, then delete its `todo`.

## Our own wording, to be approved
| What | Where | Needed |
|---|---|---|
| Story captions | `apps/game/src/data/reel.json` | A cultural review |
| One line for each space | `apps/game/src/data/moments.json` | A cultural review |
| Names of the six locked places | `apps/game/src/data/world.json` | The owner's approval |

## Pictures on the spaces
Names, order and printed instructions follow the printed board (`img/board.webp`); the rulebook does not list the spaces. Pictures come from the client's original files (`IMAN/EPS`) where they exist.

| Spaces | Picture now | Needed |
|---|---|---|
| 1, 2, 3, 8, 19, 25, 28, 34, 36, 38, 39, 42, 43 | Drawn by us in the same flat style (`apps/game/tools/spaces/draw.mjs`) | Original files from the designer |
| 28, 36, 39, 43 | Redrawn to match the print | Original files |
| 34, 38, 42 | Our own stand-ins, because the print is pixelated | Original files |
| 40 | Client art number 9 (sleeping). Our guess at the match | Confirmation |

To change one, edit `apps/game/tools/bake_art.py` and run it.
