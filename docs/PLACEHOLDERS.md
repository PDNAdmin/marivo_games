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
