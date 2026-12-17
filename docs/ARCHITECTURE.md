# MARIVO Phase 1: Architecture

Status: design for the Monday prototype and the production Phase 1 path. Choices marked (default) can change if the repo audit says otherwise.

## 1. Principles
1. **One rules engine, two places to run it.** Browser (offline solo) and server (authoritative multiplayer). Same code, same tests.
2. **Events drive the show.** The engine outputs typed events. The 3D layer animates events. Rules never live in the view.
3. **Demo-safe.** Solo mode works with zero network. Multiplayer is additive.
4. **Cheap to render.** Procedural/low-poly world, instancing, bloom only where it pays, quality tiers.
5. **Phase 2/3 ready.** Clear plug points for marketplace, likes, leaderboards, Party Mode. None built now.

## 2. System overview
```
 Player phone/laptop (browser)
 +-----------------------------------------------------------+
 |  React UI (HUD, lobby, modals)                            |
 |  R3F scene: World, Board path, Tokens, Dice, Cards, FX    |
 |  Director (events -> camera, animation, audio, particles) |
 |  Store (zustand): snapshot, event queue, settings         |
 |  Transport:  LocalTransport  |  ColyseusTransport         |
 |              (engine in-browser, bots)  (WebSocket)       |
 +-----------------------------------------------------------+
                      | commands up, events+snapshot down
                      v
 Node game server (Colyseus)                       CDN (static)
 +------------------------------------+            art, textures,
 | Room: code, seats, ready           |            audio, glTF
 | Engine instance (authoritative)    |
 | Turn clock, reconnect, BotController |
 +------------------------------------+
          |                    |
          v                    v
 Supabase/Firebase (later)   Logs and metrics
 profiles, matches, QR
```
Prototype Monday: LocalTransport plus an optional Colyseus server on one small host. No database required (guest only, QR mocked in memory).

## 3. Repo layout (default; adapt to the audit)
```
/ (existing website repo)
  apps/
    web/ or existing site     <- leave as is
    game/                     <- Vite + React + TS + R3F
      src/
        app/                  routes: /, /lobby, /play
        world/                scenes, zones, props, lighting, crowd
        board/                path, tiles, tokens
        director/             event -> animation/camera/audio
        ui/                   HUD, modals, avatar picker, QR scan
        net/                  Transport interface, Local, Colyseus
        store/                zustand
        audio/                howler or WebAudio wrapper
        demo/                 ?demo=1 director panel
    server/                   Colyseus room + bots
  packages/
    engine/                   pure TS rules (Vitest)
    shared/                   types: Command, GameEvent, Snapshot
  docs/  reference/
```
If the website is not a monorepo, keep it simple: `game/`, `server/`, `packages/engine` as sibling folders with npm workspaces. Do not migrate the website.

## 4. Rules engine (`packages/engine`)
**Pure, deterministic, seedable.** `createGame(config, seed, players) -> GameState`. `apply(state, command, ctx) -> { state, events }`. No timers inside: the host (client or server) supplies `now` and calls `tickTimeouts`.

State (public vs private):
- `players[]`: id, name, avatarId, cash, tileIndex, keys[], status (active, delayed, out, disconnected), isBot
- `bank`: key stock per corner key
- `decks`: blessing and wahala draw and discard piles (**order is server-only; never sent to clients**)
- `turn`: currentPlayerId, phase (awaitRoll, resolving, awaitVote, awaitTrade, over), consecutiveDouble6, deadlineTs
- `config`: all tunables from `config.ts`

Commands (client to engine): `ROLL`, `VOTE {choice}`, `TRADE_OFFER`, `TRADE_RESPOND`, `LIQUIDATE` (when enabled), `LEAVE`, `AUTO_PLAY` (timeout or bot).

Events (engine to views), each with `seq`:
`GameStarted, TurnStarted, DiceRolled{a,b}, TokenMoved{from,to,path}, TileLanded{tile}, CardDrawn{deck,card}, CashChanged{player,delta,reason}, KeyAwarded{player,key}, KeyExhausted{key}, VoteRequested, VoteResolved, TurnPassed{reason}, PlayerEliminated, DeckReshuffled, GameOver{winner,how}`.

Rules of the road:
- Every rule decision is covered by a test. Money invariants (no negative cash alive, keys conserved between players and bank) get property tests.
- `reference/marivo-sim.html` shows the flow. Re-implement against the **real rulebook**.
- Board layout comes from `docs/BOARD_NOTES.md` and the rulebook as **data** (`board.json`: tile type, stage, key, label), not hard-coded.

## 5. Transport and protocol
```ts
interface GameTransport {
  connect(opts): Promise<void>
  send(cmd: Command): void
  onEvents(cb: (batch: { seq: number; events: GameEvent[]; snapshot: Snapshot }) => void): void
  onPresence(cb): void           // joins, leaves, reconnects
  disconnect(): void
}
```
- **LocalTransport**: runs the engine in the browser, with `BotController` for AI seats. Used for solo and as the offline demo path.
- **ColyseusTransport**: connects to the room, forwards commands, receives `{seq, events, snapshot}`.
- `Snapshot` is the **public** state only (no deck order). The Director animates `events`; the UI reads `snapshot`. On reconnect the client receives the latest snapshot and skips old animations.
- Do not use Colyseus schema sync for game state. Messages with a sequence number are simpler and match the event-driven design.

## 6. Server (`apps/server`)
- **Colyseus room per game.** `create` generates a 6-char code (no look-alike characters). `join(code)`. Seat count 2 to 4 (cap 6). Host starts when ready.
- Holds the engine; validates every command (right player, right phase); applies; broadcasts the batch.
- **Turn clock**: server owns `deadlineTs` (25s). On expiry, issues `AUTO_PLAY`. Clients render the countdown from the timestamp.
- **Reconnect**: seat reserved 60s via Colyseus reconnection; after that `BotController` takes the seat.
- **BotController**: same command interface as humans. Simple policy (roll, vote random, trade rules TBD).
- **Autosave**: serialize state after every turn to memory (demo) or DB (production).
- **WhatsApp invite**: link `https://<host>/join/<CODE>` plus `https://wa.me/?text=<encoded message with link>`.
- Rate-limit commands per connection. Never trust client timing.

## 7. Client (`apps/game`)
Stack (default): Vite, React, TypeScript, three, @react-three/fiber, @react-three/drei, @react-three/postprocessing (bloom only), zustand, howler (or raw WebAudio), Vitest.

**Director** (the piece that makes it feel like a game):
- Queue of events, played in order with durations; UI input is locked while an animation that matters is playing.
- Camera rig with named shots: `overview`, `follow(token)`, `tileCloseup`, `cardReveal`, `keyHero`, `winnerOrbit`. Smooth damp between shots; subtle handheld shake on dice impact.
- Per event: DiceRolled (tumble plus shake), TokenMoved (hop along path, dust puffs), CardDrawn (flip, gold sparkle for Blessing, red pulse for Wahala), KeyAwarded (key floats to HUD with burst and sting), PlayerEliminated (token fades with sad trombone-free tasteful sound), GameOver (confetti, orbit, music).
- Skippable: a "fast mode" setting shortens or skips animations (also useful for bots' turns).

**Scene graph**
- `World`: sky, sun/moon, fog, ground, 4 zone prefabs, path ribbon connecting tile slots, ambient props.
- `Board`: tile slots positioned from `board.json` along a spline looping through the zones; tile meshes with icon decals.
- `Token`: stylized African-themed avatar (procedural low-poly body, gele/headwrap/agbada variants, color accent). Idle bob. Swap to glTF later.
- `Dice`: two cubes, scripted tumble to the server-provided result (no physics engine).
- `FX`: particles (instanced), confetti, fireflies, string lights.
- `Audio`: ambience per zone, SFX per event, music for lobby, play, win. Mute toggle remembered.

**UI**: HUD (cash, keys, turn timer, mini-board), lobby (create or join, code, share to WhatsApp, avatar picker), card modal, vote modal, trade modal (stretch), settings (quality, sound), end screen. Mobile-first layout; the canvas fills the screen, UI overlays it.

## 8. The world: concept and budget
Four zones the board loops through (positions in `board.json`):
1. **Introduction and Engagement**: golden-hour compound, canopy tents, aso-ebi fabrics, family seating, drummers silhouette.
2. **Wedding Ceremony**: daylight, church or ceremony grounds, floral arch, aisle.
3. **Reception**: night, big hall or open-air stage, dance floor, string lights, bloom, instanced crowd.
4. **Honeymoon**: sunrise beach resort, water plane, palms, lanterns.
Transitions: the sun/sky/fog color blends as the active token crosses zone borders.

Performance targets (tune on a real mid-range Android phone):
- Desktop 60 fps; mobile 30+ fps.
- Draw calls: under 200 (instancing for crowd, palms, lights, tiles).
- Initial download: under 8 MB, lazy-load zones after the lobby. Textures at most 2048; prefer 1024 on mobile.
- Quality tiers: `high` (bloom, shadows, crowd 300), `medium` (no bloom, crowd 80), `low` (flat shading, no shadows, crowd 0, DPR 1). Auto-pick from a quick frame-time probe; manual override in settings.
- Cap devicePixelRatio (2 on high, 1.5 medium, 1 low). Stop rendering when the tab is hidden.

Asset policy: procedural geometry and our own materials first. Existing website assets and the board photo as textures and reference. CC0 packs (e.g., Kenney, Quaternius) only after the human confirms licenses. Audio: placeholders via WebAudio now; licensed music and SFX later.

## 9. Data (production path; mocked Monday)
Supabase (default) or Firebase:
- `profiles` (id, display_name, avatar_id, created_at). Guest = anonymous auth, upgradeable.
- `matches` (id, code, config_json, state_json, status, created_at) and `match_players`.
- `qr_codes` (code_hash, batch, status, max_redemptions, created_at) and `redemptions` (code_hash, profile_id, at).
- `unlocks` (profile_id, item_id, source).
Guest-to-account upgrade keeps unlocked avatars. Row-level security on all tables. Rate-limit redemption endpoint; store only hashes of codes.

## 10. QR bridge
Demo: a "Scan box code" modal that accepts any code from a small mock list and unlocks a bonus avatar. Production: unique per-box codes, server-side redemption with limits (client decision: per household vs single-use), fraud and resale protections.

## 11. Hosting
- Static client: Vercel, Netlify, or Cloudflare Pages.
- Game server: small Node host (Railway, Render, Fly.io, or a VPS). Nigeria-first audiences may justify an African region (e.g., AWS Cape Town) later; verify latency before choosing.
- Monday: either `localhost` on the presenter's laptop (safest) or a deployed preview, with the offline solo mode as the backup.

## 12. Security and privacy
- Server authoritative; commands validated; deck order never leaves the server.
- No PII for guests. For accounts: consent, data minimization, deletion path (Nigeria NDPA; GDPR for UK/EU diaspora).
- Chat is out of scope for Phase 1. If added: moderation and reporting first.

## 13. Extension points (do not build now)
- Marketplace: `unlocks` plus an `items` catalog and a payments service (Paystack/Flutterwave). Cosmetics only, server-side ownership.
- Likes and social: public profile entity plus moderation.
- Leaderboards and badges: consume `GameOver` events into a stats table.
- Party Mode (TV casting): a second client type that renders the same snapshot, with phones as controllers.

## 14. Risks and mitigations
| Risk | Mitigation |
|---|---|
| Rulebook not yet reconciled | Engine reads rules from config and `board.json`; log deviations; ask client in meeting. |
| 3D too heavy for phones | Quality tiers, instancing, DPR caps, early real-device test. |
| Token budget runs out | Milestones each end demoable; cut list in BUILD_PLAN; short sessions. |
| Multiplayer flaky on demo day | Solo vs bots is the primary path; multiplayer shown only if tested twice. |
| Art looks amateur | Strong lighting, color grading and camera work over model detail; limit props; ask for art direction early. |
