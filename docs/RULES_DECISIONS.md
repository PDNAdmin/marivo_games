# Rules decisions

What the engine does where the rulebook or board is silent or unclear, as of M1 (17 Dec 2026). Values are in `packages/engine/src/config.ts` unless noted. Question numbers refer to `BOARD_NOTES.md`.

## Quick Match (the teaser)
`QUICK_MATCH` in `config.ts` changes these for the teaser only. **The owner should know about them.**

| Change | Rulebook | Why |
|---|---|---|
| *(Removed 21 Dec 2026)* Walking past a key corner no longer collects its key | Only landing on it | Now the same as the rulebook, at the presenter's request |
| Put a Ring on It (#18) gives the Ring key | Ring comes from the Blessing deck only | The space itself prints "Ring secured" |
| 4 copies of every key | Not stated | Everyone can always still win |
| Social spaces show their text with no vote | Players follow the instruction | Bots cannot take a selfie or say a prayer |

300 bot games, median rolls with landing only: 115 with 2 players, 172 with 3, 215 with 4. Won with 5 keys: 43%, 58%, 76%; the rest by the others running out of money. (With walking past: 45, 55 and 62 rolls.) **This is far longer than the 5 to 8 minute target**: open question, for example first to 3 keys.

## Placeholders to replace
| What | Now | Where |
|---|---|---|
| **All Blessing Time and Wedding Wahala text and amounts (Q1)** | 15 + 15 invented cards, each flagged `placeholder: true` | `cards.json` |
| Card split (Q2) | 40 = 15 Blessing + 15 Wahala + 10 Knot Keys (guess) | same file, `keyCopies` |

## Needs a client answer
| Topic | Engine does | Switch |
|---|---|---|
| Copies of each key (Q3) | 2 each. `CLAUDE.md` set this for corner keys; extended to Spouse and Ring | `keyCopies` |
| Duplicate keys | Not given to a player who already holds one. **Deviates from the rulebook**, which lets players hold and swap duplicates: without trading they would only block others | `allowDuplicateKeys` |
| Trading | Not built (stretch goal) | - |
| Corner with no keys left | Player gets ₦20,000 (invented amount) | `exhaustedCornerReward` |
| #18 Put a Ring on It (Q4) | Nothing happens. The rulebook says Ring comes only from the Blessing deck, and the rulebook wins. The ₦400K line needs trading | `ringSpaceAwardsRing` |
| #43 Drop all your winning cards (Q5) | All keys go back: corner keys to the bank, Spouse and Ring to random places in the Blessing draw pile | - |
| #7 Skip to Reception (Q6) | Jumps to #23 and plays it (draws a Blessing). Corners in between give nothing | `board.json` `to` |
| #14, 19, 21, 36 (Q9) | The other players vote yes or no. No reward or penalty | `challengeReward` (0) |
| #16, 30 (Q9) | Everyone votes for another player, never themselves. No reward | `challengeReward` (0) |
| #28 Crush reveal or ₦25K | The player chooses. Revealing is free and not voted on | `board.json` |
| Cannot pay a collector in full (Q12) | Collector gets what is left, payer is out | - |
| Player count | 2 to 6 allowed. The rulebook says 2 to 5 | `maxPlayers` |

## Settled, or a default already in CLAUDE.md
- Votes: majority wins; a tie or no votes means skip. With 2 players a pick vote always ties.
- Double 6: land, play the space, roll again. The third in a row passes the turn without moving.
- Double 6 onto a "miss a turn": the extra roll still happens, then the next turn is missed.
- Having ₦0 is fine. A player is out when they cannot pay in full. No liquidation window.
- An eliminated or leaving player's keys go back as in #43, and any cash goes to the bank.
- Tied start rolls: only the tied players roll again.
- Passing or landing on START pays nothing.
- Reshuffle happens when someone must draw from an empty pile. Held Spouse and Ring stay out.
- Timeouts: 25s to roll, then the engine rolls. 25s for #28, then it pays if affordable, otherwise free. 15s for votes, then it counts the ballots cast.

## Differences from ARCHITECTURE.md
- `createGame(players, seed, { now }, overrides)` returns `{ state, events }`, so the start rolls can be animated.
- No `AUTO_PLAY` command: `tickTimeouts` does that job, and clients cannot misuse it. No `TRADE_*` or `LIQUIDATE` yet.
- Added a `CHOOSE` command and `awaitChoice` phase for #28.
- The client calls `transport.ready()` when its animations have caught up. `LocalTransport` holds bots and the turn clock until then, so nobody loses time to an animation. The server (M5) needs its own allowance for this.
- Disconnect grace and bot takeover belong to the server (M5). `isBot` on a player is all the engine needs.

## Game length (bot simulation, placeholder cards)
500 games, all finished:

| Players | Median rolls | 10th to 90th percentile | Won by 5 keys |
|---|---|---|---|
| 2 | 129 | 85-171 | 31% |
| 3 | 209 | 143-271 | 40% |
| 4 | 304 | 184-375 | 41% |
| 5 | 412 | 239-499 | 35% |

Four players, 200 games per setting:

| Setting | Median rolls | Won by 5 keys |
|---|---|---|
| 1 copy of each key | 364 | 8% |
| 2 copies (default) | 291 | 48% |
| 3 copies | 254 | 64% |
| 4 copies | 227 | 71% |
| 4 copies, half the starting cash | 145 | 24% |

The box says 30 to 45 minutes. About 300 rolls in that time means 6 to 9 seconds a roll, which is too fast at a table. Trading or different card amounts would change this, so retune when the real cards arrive.
