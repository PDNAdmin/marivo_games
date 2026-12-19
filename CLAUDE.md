# MARIVO: Virtual World Game (Phase 1 prototype)

Read this file first, every session. Keep it lean. Detail lives in `docs/ARCHITECTURE.md` and `docs/BUILD_PLAN.md`.
The product name is **MARIVO** (never "Marivaux").

**Resuming work? Read `docs/HANDOFF.md` next: current status, decisions and traps. Update it at the end of each milestone.**

## Mission and deadline
- Build a **cinematic 3D virtual Nigerian-wedding world** wrapped around a **fully working online board game**.
- **Client demo: Monday 21 Dec 2026.** Client: Dr. Olufemi and Ebunoluwa Kolawole (Marivo Board Game Ltd). Built by Pishon Digital Network.
- Goal of the demo: they see the vision and say "yes, build it". It must look impressive, run without crashing, and play a complete game.
- "GTA 6 kind of wow" means: cinematic camera, rich lighting, living scenery, juicy animation and sound. It does NOT mean open-world scale. Small world, high polish.
- We have a **token budget**. See "Working agreements" below. Obey it.

## Where truth lives (priority order)
1. `docs/rulebook.md`: the physical rulebook. Authoritative for rules, board layout, cards, amounts.
2. `docs/proposal.md`: the Phase 1 scope the client received (features and the 9 rulebook decisions).
3. `docs/BOARD_NOTES.md`: text description of the board photo and other reference images (create once, see below).
4. `reference/marivo-sim.html`: a throwaway 2D simulation. Its **tile layout, card text, fine amounts and economy are PLACEHOLDERS I invented**. Reuse only its logic patterns (turn flow, double-6 cap, key scarcity). Never treat its numbers as real.
If sources conflict, the rulebook wins. Log every deviation in `docs/RULES_DECISIONS.md`.

## First actions (before writing any game code)
1. **Audit the existing repo** (this is the Marivo website, already pulled from GitHub). Check `package.json`, framework, build tool, folder layout, styling approach, brand colors and fonts, and existing assets. Write a short `docs/REPO_AUDIT.md`. **Do not restructure or break the website.**
2. Add the game as a **new app/workspace** (default: `apps/game`) unless the audit shows a better fit. Reuse the website's brand tokens.
3. If the rulebook is a PDF or image, convert it **once** to `docs/rulebook.md`. If it is not in the repo yet, ask the human to add it.
4. View the board photo and any reference images **once**, write `docs/BOARD_NOTES.md` (tile order, colors, stage zones, corner tiles, motifs), then work from the text. Do not keep re-viewing images.
5. Inventory existing assets into `docs/ASSETS.md` (path, type, use, license if known).

## Product scope (Phase 1 per proposal)
IN: dice, four stages (Introduction and Engagement, Wedding Ceremony, Reception, Honeymoon), Blessing Time and Wedding Wahala cards, 5 Knot Keys (Spouse, Ring, Venue, Officiant, Holy Book), automated Banker and referee (start funds ₦710,000), 2 to 4 players (room cap 6), private room with 6-char code and WhatsApp invite link, single-player vs AI, African-themed avatars, guest play then optional sign-up, autosave and reconnect, audio and win animations, physical-box QR bonus (mocked for demo).
OUT (Phase 2/3, do not build): marketplace, likes, leaderboards, Party Mode, Couple Chemistry quiz, dream-wedding simulator, native apps, payments.
Win: first to 5 Knot Keys, or last solvent player. No cash for passing START.

## Rule defaults until the rulebook or client says otherwise
| Topic | Default |
|---|---|
| Deck reshuffle | Discard reshuffles when draw pile empties. Held Spouse and Ring are excluded. |
| Corner key scarcity | 2 copies per corner key per match. If exhausted, alternative cash reward. |
| Trading | Stretch goal. Own turn only, key-for-key or key-for-cash. |
| Bankruptcy | Instant elimination; keys return to bank. 30s liquidation window is TBD. |
| Turn timer | 25s then auto-roll. Disconnect: 60s grace, then bot takeover. |
| Double 6 | Roll again; third consecutive double 6 passes the turn. |
| Challenge spaces | Majority vote. 2-player and solo: bots auto-vote, tie means skip. |
| QR redemption | MOCKED. One code binds up to 3 accounts (placeholder). Client decision pending. |
Every number above is a default. Put all tunables in `packages/engine/src/config.ts`.

## Architecture in one paragraph
Monorepo: `packages/engine` is a **pure TypeScript rules engine** (no DOM, no network, seedable RNG). It takes commands and returns state plus typed events. The **same engine** runs in the browser for offline solo/bots (`LocalTransport`) and on a Node **Colyseus** server for authoritative multiplayer (`ColyseusTransport`). The client is **Vite + React + TypeScript + react-three-fiber (three.js) + drei + zustand**. A **Director** consumes engine events and plays camera moves, animations, particles and audio. Details in `docs/ARCHITECTURE.md`.

## Non-negotiables
- Runs in a mobile browser, no install. Must stay playable on a mid-range Android phone (quality tiers, see architecture).
- **Server-authoritative**: clients send commands only; they never decide dice, cards or money.
- **Demo must work offline**: solo vs bots needs no server and no network. Multiplayer is additive.
- Engine stays DOM-free and fully unit-tested (Vitest). No game rule lives in a React component.
- All money in integer naira. Format with one helper.
- No secrets in the repo. Use `.env` and `.env.example`.
- Procedural or CC0 assets first. Do not add large binary assets without telling the human the size and license.

## Working agreements (token discipline)
- **One milestone per session.** Start with plan mode, state the plan in under 15 lines, then build. Run `/clear` between milestones.
- **Commit after every milestone** with a clear message. The last commit must always be demoable.
- Read only what you need. Never open `node_modules`, lockfiles, build output, or large binaries. Use grep/glob before reading whole files.
- Do not re-read files you just wrote. Prefer targeted edits over rewriting files.
- Verify with cheap checks: `vitest` for the engine, `tsc --noEmit`, and at most **two** browser screenshots per milestone.
- Time-box polish: if a visual tweak takes more than two iterations, ship it and move on.
- Do not generate speculative abstractions, docs nobody asked for, or extra features.
- If something is ambiguous and it changes the design (board layout, card list, amounts), **ask the human**. Do not guess silently.
- Keep replies short. Report: what changed, how to run it, what is next.

## Commands
- Install: `npm install` (from the repo root, Node 22.12+)
- Dev (game): `npm run dev:game`, then http://localhost:5180 (add `-- -- --host` to test on a phone)
- Dev (server): not built yet (M5)
- Test engine: `npm run test:engine` (all packages: `npm test`)
- Typecheck: `npm run typecheck`
- Build: `npm run build:game` (output in `apps/game/dist`, try it with `npm run preview:game`). Never add a root script named `build`: Vercel would run it for the website.

## Visual direction
Warm, celebratory Nigerian wedding: gold (#D9A521), deep green (#0B6B3A), terracotta (#B5482A), cream. Gele and aso-ebi patterns, string lights, tents and canopies, palm trees. Four stage zones with their own lighting: Introduction and Engagement at golden hour, Wedding Ceremony in bright daylight, Reception at night with bloom and party lights, Honeymoon at sunrise on a beach. Use website brand tokens where they exist.

## Definition of done for Monday
- Opening cinematic, then lobby, then a full game start to finish vs 3 bots in the 3D world, with a winner celebration.
- Two browsers can join one private room by code and play (if milestone 5 lands; otherwise say so honestly in the demo).
- `?demo=1` director panel works (force dice, jump stage, trigger win). Hidden from normal users.
- Smooth on a laptop, acceptable on a phone. No console errors. Works offline in solo mode.
- Deployed or runnable from one command, plus a rehearsed 5-minute demo script in `docs/DEMO_SCRIPT.md`.

## Don'ts
- Don't touch or restyle the existing website outside the new game app.
- Don't implement marketplace, likes, payments, accounts beyond guest, or real QR issuance.
- Don't trust `reference/marivo-sim.html` numbers. Don't call the product "Marivaux".
- Don't claim something works unless you ran it.
