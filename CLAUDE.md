# MARIVO Teaser: Presentation MVP

Read this file first, every session. Keep it lean. The product name is **MARIVO** (never "Marivaux").

## What this is (and is not)
- This is a **teaser for a presentation on Monday 21 Dec 2026**, not the product. Audience: the owner, Dr. Olufemi and Ebunoluwa Kolawole (Marivo Board Game Ltd). Built by Pishon Digital Network.
- A separate slide deck will show the full feature roadmap. **The teaser deliberately shows only a polished slice.** Do NOT build, or hint at, anything outside "Teaser scope". Everything else is a locked "Coming soon" card.
- It is **not** a full game and must not look like one that is nearly finished.

## Two goals (both mandatory)
1. **WOW.** The look, camera, lighting, animation and sound must impress people in the first 10 seconds.
2. **EVERYONE CAN PLAY.** Anyone opens a link on **their own phone**, taps Play, and plays a full match with **no install, no login, no errors, no dead ends**. Reliability beats extra features every time.

## Where truth lives (priority order)
1. `docs/brief.md`: the owner's own brief (MARIVO Live: Play, Connect, World). Final. Save the owner's text there verbatim if missing.
2. `docs/rulebook.md`: the physical rulebook. The digital game is a more updated version, so the brief wins where they differ. Use it for core mechanics.
3. The existing website (this repo): brand tokens, logo SVGs, board and card images, the 16 named board spaces, the cultural glossary.
4. `docs/BOARD_NOTES.md`: text description of the board and card photos (create once, see "First actions").
5. `reference/marivo-sim.html`: a throwaway 2D simulation. Its tile layout, card text, amounts and economy are **placeholders**. It may be reused as a "Lite" fallback (see Reliability).
6. `docs/ARCHITECTURE.md`, `docs/BUILD_PLAN.md`, `docs/WORLD_KIT.md`: the **full vision and production design, for later**. For the teaser, only build what this file's "Teaser scope" lists. This file overrides those docs.
Log open questions and deviations in `docs/RULES_DECISIONS.md`.

## Existing work and environment (read this first)
- A **previous Claude Code session already built an earlier game prototype**: the board and some automated gameplay. We are now in a **new environment**, so that code may or may not be here.
- **Step 0: look for it** (game, board or engine folders, `git log`, recent files). If it is here, audit it into `docs/PRIOR_WORK.md`: what exists, how to run it, what works, what is broken, and which rules it encodes. **Continue from it. Do not rewrite from scratch.** Keep what is sound (board layout, turn loop, automation), refactor into the structure below only where needed, and re-verify its rules against `docs/rulebook.md`. Treat its card text, amounts and tile effects as unconfirmed.
- If it is **not** here, ask the human to copy it in. Do not recreate it from memory.
- Skip milestones the prior work already covers, and record which in `docs/PRIOR_WORK.md`. If it contains features outside "Teaser scope", leave them disabled or hidden; do not extend them.
- Never delete prior work. Keep superseded code in git history or an `archive/` folder.
- The proposal we sent is saved as `docs/proposal.md` (the "MARIVO Online Gaming Experience" Phase 1 scope PDF, dated 2 Nov 2026). See "After the presentation".

## Cards and board content: NOT final yet
- The real 40 cards (Knot Key, Blessing Time, Wedding Wahala) and the effects of the board spaces will be collected **on Mon 21 Dec by playtesting the physical game**. They do not exist in the repo yet.
- Until then use **placeholder content**, each item marked `TODO real card` or `TODO real space effect`. Keep placeholder text generic and plausible, and never treat it as final.
- Keep all content in data files (`cards.json`, `board.json`). Replacing placeholders with real content must need **zero code changes**.
- Keep a short list of placeholders in `docs/PLACEHOLDERS.md` so we can swap them fast.

## First actions (before writing game code)
1. **Audit this repo** (the existing Marivo website): framework, build tool, folders, styling, fonts, brand tokens, assets. Write `docs/REPO_AUDIT.md`. **Do not restructure or break the website.**
2. Add the game as a **new app** (default `apps/game`) deployed as its own static site on Vercel. Reuse website brand tokens, logo SVGs and images, with the owner's permission.
3. Convert the rulebook PDF **once** to `docs/rulebook.md`.
4. View the board photo and any photos in `docs/reference/` **once**; write `docs/BOARD_NOTES.md` (tile order, the 16 named spaces by side, corners, motifs, and any card text that is actually readable). Then work from text.
5. If card photos or a card list appear later in `docs/reference/`, read them once and update `cards.json`. Until then, follow "Cards and board content: NOT final yet". The owner knows his game, so never present invented card text as real.

## Teaser scope (build ONLY this)
1. **Opening:** the box opens and the miniature world unfolds (about 8 seconds, skippable).
2. **Home screen:** MARIVO title, a big **Play** button, and locked "Coming soon" cards.
3. **Piece pick:** choose a figurine and a name (4 to 6 African-themed pieces, one tap).
4. **Quick Match:** you vs 1 to 3 bots, fully local, no server. Target **5 to 8 minutes** per match.
5. **Full turn loop in 3D:** two dice, movement, the four stage zones, Blessing Time and Wedding Wahala cards, Knot Keys, automated Banker, bankruptcy, winner celebration, Play again.
6. **Presenter tools:** `?demo=1` panel (force dice, jump to a zone, give a key, trigger win, fast mode). Hidden from normal users.

**Locked "Coming soon" cards** (non-functional; tapping shows a small "Coming soon" message; **never** a fake screen or a half-working button): Play with friends (private rooms), Couple Chemistry, Party Mode, Wardrobe and fashion packs, Leagues and tournaments, Wedding Quest, More cultural editions.

**OUT, do not build:** multiplayer and servers, accounts, trading, outfits and wardrobe, venue or decor pickers, QR-box unlock, shop or marketplace, leaderboards, Connect games, payments, chat. If tempted to add a feature not listed here, **don't**.

## Teaser rules (simplified, based on the rulebook)
- 2 to 4 seats on a phone (you plus bots). Each starts with **₦710,000**. Highest two-dice total starts; play goes **anti-clockwise**. Move by the **total of both dice**. Several pieces may share a space.
- Four stages = four board sides: Introduction and Engagement, Wedding Ceremony, Reception, Honeymoon.
- Cards: Blessing Time and Wedding Wahala. Spouse Secured and Ring Secured are hidden in the Blessing Time deck. Venue, Officiant and Holy Book are awarded on their **corners**. **Win: collect all 5 Knot Keys.**
- Double 6: roll again (third in a row passes the turn). No cash for passing START.
- Out of money and unable to pay: eliminated (instant). Last player standing also wins.
- Turn timer 25s then **auto-roll**. Bots play after a short delay. A match must never get stuck.
- Excluded: trading, liquidation window, real-money contribution, betting.
- All tunables in `packages/engine/src/config.ts`. Money in integer naira with one formatter.

## Architecture for the teaser: client-only
- `packages/engine`: **pure TypeScript** rules (no DOM, no network, seedable RNG). Commands in, state plus typed events out. Unit-tested with Vitest, including a **500-game bot simulation** proving every game ends and no state gets stuck.
- `apps/game`: Vite + React + TypeScript + react-three-fiber + drei + zustand. A **Director** turns engine events into camera moves, animation, particles and audio.
- Cards, board spaces and money amounts live in **data files** (`cards.json`, `board.json`), not in code.
- **No server.** Static hosting only. Autosave to `localStorage` after every turn so a refresh resumes the match.
- The production design (Colyseus multiplayer, accounts, database) is in `docs/ARCHITECTURE.md`. **Do not build it now.**

## Reliability (goal 2): acceptance checklist
- Opens from a plain URL on **iPhone Safari, Android Chrome and desktop Chrome**. No login, no install, no permissions prompt.
- Works on a mid-range Android phone: automatic **quality tiers** (high, medium, low) from a quick frame-time probe; cap devicePixelRatio (1.5 medium, 1 low); bloom and shadows only on high; keep draw calls low with instancing.
- **Small and fast:** aim for under about 5 MB initial download; lazy-load heavy assets after the home screen; show a loading screen with progress. Test on throttled mobile network.
- **Audio never blocks play:** start sound only after the first tap; a mute toggle; the game is fully playable muted.
- **Never stuck:** global error boundary with a friendly "Restart" button; a Restart and Quit button always reachable; turn timer auto-roll; autosave and resume.
- **Graceful fallback:** if WebGL fails or the device is too slow, switch to a **Lite 2D mode** (restyle `reference/marivo-sim.html`) instead of showing an error. Do this last, if time allows.
- Portrait-first layout with safe-area insets; large tap targets; no hover-only controls.
- Zero console errors in a full match on all test devices.

## Wow (goal 1): what to invest in
- **Staging:** the board sits on a table like a real box game. Inside its centre is a **miniature Nigerian wedding world**. Low, close camera; pieces as figurines; a player rail at the bottom with name and cash; pill-shaped action buttons. A reference screenshot of another company's licensed game was used for staging inspiration **only**. Never copy its assets, tokens, HUD icons, wording or layout.
- **Look:** playful, illustrated, toy-like, bold outlines, warm light (matches the logo and website). Zones: Introduction and Engagement = pink, Wedding Ceremony = blue, Reception = green, Honeymoon = orange, on a deep purple (#352665) interface. Verify against the repo audit.
- **Set pieces from the 16 named spaces** (e.g. Dowry, Bridal Entry with Father, Zenche, Naija Jollof Rice Time, Cutting the Cake, DND: Just Married). Build only what is visible from the play camera; keep each zone small and polished. See `docs/WORLD_KIT.md` for ideas; do not build all of it.
- **Juice:** dice tumble with a small camera shake, token hops with dust, card flip (gold sparkle for Blessing, red pulse for Wahala), key flies to the HUD with a burst and sound sting, winner confetti and camera orbit, lighting that shifts as you move between zones.
- Lighting, camera and animation give more wow per hour than extra models. Use website assets, procedural shapes, and CC0 props only (confirm each license).

## Culture and legal (non-negotiable)
- The game blends **Yoruba, Igbo and Hausa** traditions (glossary also has Fulani and Islamic terms). Use the glossary for naming. Depict all cultures respectfully; no caricature. Ask the human when unsure.
- **"First Dance: Naira Rain"**: show as stylised confetti or glowing blessing tokens. **Never** depict realistic naira notes or CBN branding being sprayed, and do not copy real banknote designs in the UI. Naira spraying is regulated in Nigeria.
- No real brand logos, venue names, songs or artiste/MC likenesses without the owner's permission. No betting, no real-money pots, and nothing implying pay-to-win.
- Guest play only; collect no personal data. The physical game is 14+.

## Working agreements (token discipline)
- **Milestone order:** T1 audit and scaffold; T2 engine and tests; T3 phone-playable graybox (**tag `demo-fallback`**); T4 world and look; T5 juice and audio; T6 reliability, devices, deploy and presenter panel; T7 Lite fallback if time allows. Each milestone ends **demoable and committed**. This order replaces the one in `docs/BUILD_PLAN.md`.
- One milestone per session. Plan mode first, plan in under 15 lines, then build. `/clear` between milestones.
- Read only what you need. Never open `node_modules`, lockfiles, build output or big binaries. Grep and glob before reading whole files. Don't re-read files you just wrote; prefer targeted edits.
- Verify cheaply: `vitest`, `tsc --noEmit`, at most **two** browser screenshots per milestone.
- Time-box polish: if a visual tweak takes more than two iterations, ship it and move on.
- No speculative abstractions, extra docs or extra features. If an ambiguity changes the design, **ask the human**.
- Keep replies short: what changed, how to run it, what is next.

## Commands
- Install: `npm install` (Node 22.12+)
- Dev: `npm run dev:game`, then http://localhost:5180 (phone on the same Wi-Fi: `npm run dev:game -- -- --host`)
- Test: `npm test` (engine only: `npm run test:engine`)  - Typecheck: `npm run typecheck`
- Build: `npm run build:game` (output in `apps/game/dist`, try it with `npm run preview:game`). Never add a root script named `build`: Vercel would run it for the website.
- Deploy: not set up yet (T6)

## Definition of done
- Anyone can open the link on their phone and finish a Quick Match: opening, home, piece pick, match, winner, Play again.
- Tested on at least one iPhone, one mid-range Android phone and desktop Chrome, with zero console errors and no stuck states.
- Coming soon cards are visible, locked and honest.
- `?demo=1` panel works on the presenter's laptop.
- Deployed to a shareable URL; a rehearsed 5-minute script in `docs/DEMO_SCRIPT.md`.

## After the presentation (NOT now)
- The proposal PDF defines the **full Phase 1 build**. When the full build starts (after approval), include **everything in it**: private multiplayer rooms with a 6-character code and WhatsApp invite link (2 to 4 players, capacity up to 6; the owner's brief says 2 to 6), automated Banker and referee, solo mode vs AI, African-themed avatars and customization, guest entry with autosave and reconnect, audio and celebration polish, the physical-box QR bridge, and the nine rulebook decisions in the proposal.
- The production design (Colyseus server, database, accounts) is in `docs/ARCHITECTURE.md`.
- **Do not build any of this for the teaser.** But keep the engine pure and the content data-driven so adding it later is easy.

## Don'ts
- Don't touch or restyle the existing website outside the new game app.
- Don't build anything outside Teaser scope. Don't expose unfinished features, ever.
- Don't trust `reference/marivo-sim.html` numbers. Don't say "Marivaux". Don't claim something works unless you ran it.