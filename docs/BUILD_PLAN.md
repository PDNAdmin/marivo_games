# MARIVO Prototype: Build Plan for Claude Code

Deadline: Monday 21 Dec 2026 client demo. Every milestone ends with a **commit and a demoable build**. Do one milestone per session, in plan mode, then `/clear`.
Paste the prompt under each milestone. The text in [brackets] is for you to fill in.

## Before you start (you, the human, 10 minutes)
- Put the **rulebook** in `docs/` (PDF is fine; Claude Code converts it once).
- Put the **board photo and other reference images** in `docs/reference/`.
- Put the earlier 2D simulation at `reference/marivo-sim.html` and the proposal PDF in `docs/`.
- Copy `CLAUDE.md` to the repo root and `ARCHITECTURE.md` and `BUILD_PLAN.md` into `docs/`.
- Note which **assets** from the website you want reused (logo, patterns, fonts, photos).

## M0. Audit and scaffold (small)
Prompt:
> Read CLAUDE.md. Do the "First actions" section: audit this repo into docs/REPO_AUDIT.md, convert the rulebook to docs/rulebook.md, describe the board photo in docs/BOARD_NOTES.md, inventory assets in docs/ASSETS.md. Then scaffold apps/game (Vite, React, TS, react-three-fiber, drei, zustand), packages/engine and packages/shared with Vitest, and fill in the Commands section of CLAUDE.md. Don't touch the website. Stop and list any open questions about the board layout, cards and amounts.

Done when: audit docs exist, `dev` and `test` commands run, open questions listed for you to answer.

## M1. Rules engine (core)
Prompt:
> Build packages/engine per docs/ARCHITECTURE.md section 4. Source of truth is docs/rulebook.md; use reference/marivo-sim.html only for flow patterns. Board as data in board.json. Typed commands and events with seq numbers, seedable RNG, tunables in config.ts. Implement: dice and double-6 cap, movement, 4 stages, Blessing and Wahala decks with reshuffle (held Spouse and Ring excluded), corner key scarcity, banker (₦710,000), challenge vote, bankruptcy, turn timeout handling via tickTimeouts, win conditions, BotController basic policy. Write Vitest tests including a 500-game bot simulation asserting every game ends and money and key invariants hold. Log deviations in docs/RULES_DECISIONS.md.

Done when: tests pass, simulation reports game length stats, rules match the rulebook.

## M2. Graybox 3D playable (the safety net)
Prompt:
> Build apps/game graybox per ARCHITECTURE sections 5 and 7: LocalTransport using the engine, zustand store, a simple 3D board loop from board.json (flat colored tiles), tokens, scripted dice tumble, HUD with cash, keys and turn timer, card modal, vote modal, end screen, solo vs 1 to 3 bots. No world dressing yet. Keep the Director minimal (event queue with durations). Mobile-first layout.

Done when: a full game is playable start to finish in the browser. **This is your fallback demo.** Commit and tag `demo-fallback`.

## M3. World dressing (the "wow" starts)
Prompt:
> Dress the world per ARCHITECTURE section 8: four zone prefabs (procedural or from our assets), sky and lighting per stage with smooth blending as the active token moves, path ribbon, string lights, palms, tents or canopies, instanced crowd at the reception, water plane on the beach, fog, and bloom on high quality. Add quality tiers (high, medium, low) with an automatic probe and a settings override. Follow docs/BOARD_NOTES.md for colors and motifs. Stay under the draw-call and download budgets; report numbers.

Done when: each zone looks distinct and the game still runs smoothly on your phone.

## M4. Cinematics and juice
Prompt:
> Implement the Director per ARCHITECTURE section 7: camera rig with named shots and smooth transitions, opening flyover of the village into the title MARIVO and the lobby, per-event animations (dice impact shake, token hops with dust, card flips with gold sparkle for Blessing and red pulse for Wahala, key-awarded float-to-HUD with particle burst, elimination, winner confetti and orbit), skippable fast mode. Audio: WebAudio placeholders for SFX and ambience per zone with a mute toggle. Keep animations short and skippable.

Done when: a full game feels cinematic, and bot turns can be sped up.

## M5. Multiplayer (do before avatars if the client cares most about online play)
Prompt:
> Build apps/server with Colyseus per ARCHITECTURE section 6 and ColyseusTransport on the client. Create or join a room with a 6-char code, WhatsApp invite link, lobby ready-up, authoritative engine, server turn clock, 60s reconnect then bot takeover, per-turn autosave in memory. Add a test that two scripted clients finish a game. Keep LocalTransport as the offline path.

Done when: two browsers play one game by code, and a refresh mid-game rejoins the seat.

## M6. Avatars, guest flow, QR mock
Prompt:
> Add an avatar picker with 6 to 8 African-themed procedural avatars (gele, headwrap, agbada, aso-ebi color variants) shown in 3D, guest play with no sign-up, a "Scan box code" modal (mock codes, unlock bonus avatar, redemption limit from config), and saved preference in localStorage. No real accounts or database yet.

Done when: choosing an avatar shows in the lobby and on the board; a mock QR code unlocks a bonus avatar.

## M7. Demo hardening
Prompt:
> Add the ?demo=1 director panel (force dice values, jump to a stage, give a key, trigger winner, toggle fast mode, reset). Make solo mode fully offline (verify with the network disabled). Fix console errors, add a loading screen, handle tab-hidden pause and resize. Add a production build and one-command start. Write docs/DEMO_SCRIPT.md: a rehearsed 5-minute run (cinematic, lobby, quick turns, a key win, a wahala moment, multiplayer join if stable, winner celebration, then "what Phase 2 and 3 add"). Report final perf numbers.

Done when: you can run the demo twice in a row on the presenting device without a hitch.

## Cut list (if time or tokens run short, cut from the bottom)
1. Trading modal and liquidation window (not in this plan; stays out)
2. QR mock and avatar variety (M6)
3. Multiplayer (M5): demo solo and say it is built next
4. Crowd and bloom in M3
Never cut: M1, M2, M4 camera and key/dice animations, M7.

## Token tips
- Plan mode first, then build. Keep each prompt scoped to its milestone.
- Make Claude Code write what it learns into `docs/` (audit, board notes, rules decisions) so later sessions read short files instead of exploring again.
- Ask for diffs and short reports, not full file echoes.
- Use one or two screenshots per milestone, not a screenshot per tweak.
- If a model or texture hunt is eating time, fall back to procedural shapes and better lighting.

## Questions to settle with the client on Monday (also capture in docs/RULES_DECISIONS.md)
1. Final art direction and budget: 2.5D, full 3D, or walkable world.
2. The 9 rulebook decisions, especially trading, liquidation window, challenge voting in small rooms, QR redemption limits.
3. Expected concurrent players at launch.
4. Who supplies art, music and the final board layout.
