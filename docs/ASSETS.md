# Asset inventory

Existing website assets, 17 Dec 2026. The website owns these files: import them from the game, do not move or edit them. "Client" means supplied for or made for MARIVO; no licence file is in the repo, so treat every licence here as unconfirmed unless stated.

| Path | Type, size | Shows | Use in game | Licence |
|---|---|---|---|---|
| `img/board.webp` | 1400x1399, 149 KB | Full board artwork | Reference, mini-map, tile decals at small size | Client |
| `img/card-blessing.webp` | 451x700, 16 KB | Blessing Time card **back** | Card mesh back | Client |
| `img/card-wahala.webp` | 450x700, 18 KB | Wedding Wahala card **back** | Card mesh back | Client |
| `img/card-knot.webp` | 900x1391, 47 KB | Knot Key card **back** | Key card back | Client |
| `img/Winning Cards_AW.png` | 2147x3318, 233 KB | Same Knot Key back, print size | Skip, use the webp | Client |
| `img/ring.webp` | 557x700, 49 KB | Ring in a box | Ring key face, HUD icon | Unconfirmed |
| `img/venue-2.webp` | 495x700, 68 KB | Church with twin spires | Venue key face, HUD icon | Unconfirmed |
| `img/officiant.webp` | 700x696, 46 KB | Signed certificate with gold confetti | Officiant key face, HUD icon | Unconfirmed |
| `img/holybook.webp` | 700x560, 58 KB | Open book with ribbon | Holy Book key face, HUD icon | Unconfirmed |
| `img/dice.webp` | 700x489, 36 KB | Cream dice, red pips, heart for 1 | Reference for 3D dice | Client |
| `img/piece.webp` | 700x699, 62 KB | Dancing bride and groom on a disc | Token reference | Client |
| `img/note.webp` | 700x369, 27 KB | ₦20,000 Marivo note | Cash FX texture | Client |
| `img/hero-characters.webp` | 1567x609, 110 KB | Six guests in Nigerian dress | Avatar reference, lobby art | Client |
| `img/marivo-logo.svg`, `-white.svg` | 12 KB, 5 KB | Logo | Title, loader, HUD | Client, registered trademark |
| `img/pattern-adire.svg` | 1 KB | Adire tile | Ground and fabric texture | Client |
| `img/pattern-confetti.svg`, `pattern-petals.svg` | 1 KB each | Tiling patterns | UI backgrounds, FX | Client |
| `fonts/Anton-Regular.ttf` | 158 KB | Display face | Titles | SIL OFL 1.1 |
| `fonts/Quicksand-VariableFont_wght.ttf` | 124 KB | Body face | UI text | SIL OFL 1.1 |
| `media/marivo-how-to-play.mp4` | 13 MB, 4:02, with audio | Rules video, voiceover | None. Too big for the game bundle | Client, CapCut watermark |
| `media/marivo.mp4` | 14 MB, 4:45, silent | Same video, no voiceover; the page does not use it | None | Client |
| `media/how-to-play-poster.jpg` | 169 KB | Video poster | None | Client |
| `downloads/MARIVO-Rulebook.pdf` | 592 KB | Rulebook | Transcribed in `rulebook.md` | Client |
| `favicon.svg`, `favicon-32.png`, `apple-touch-icon.png` | small | Site icons | Reuse for the game | Client |

## Missing
- Blessing Time and Wedding Wahala card **fronts** (text and art).
- A Spouse Secured picture. The site draws a plain heart in SVG.
- Clean art for Honeymoon spaces 34, 38, 40 and 42, which are pixelated in `board.webp`.

## Recoverable from git history
Deleted from `img/` in commit `fe20908`, about 500-700 px each. Restore one with `git show fe20908^:img/<name>.webp > <path>`. Licence unconfirmed. None shows card text or amounts.

| File | Shows | Use in game |
|---|---|---|
| `venue-1`, `venue-3`, `venue-4` | Mosque, modern hall, castle | Venue key variants (with `venue-2`, the church), world buildings |
| `letter`, `bridal-list` | Framed Letter of Intent, oval Bridal List | Spaces 2 and 3 |
| `aso-ebi`, `kola` | Folded aso-ebi cloth, bowl of kola nuts | Props, card art |
| `wrong-date` | "Save the Date" invitation, Tolu & Bola, 2062 | Possibly Wedding Wahala card art |
| `cards` | Five generic quote cards | None; not the MARIVO decks |

Four venue pictures may mean there are four Venue key cards. That is a guess: confirm with the client.

## Used by the game (baked by `apps/game/tools/bake_art.py`)
| File | Source | Licence |
|---|---|---|
| `room.hdr`, `backdrop.webp` | Poly Haven, Lebombo | CC0 |
| `wood.webp`, `wood-normal.webp` | Poly Haven, wood_table_001 | CC0 |
| `figurines.webp` | `marivo-handoff/art/characters` (generated) | Confirm commercial terms with the generator |
| `spaces.webp` | Client art in `IMAN/EPS` and the printed board | Client |
| `models/*.glb` | Our Blender models, see `ASSET_REVIEW.md` | Ours |
| Coast outlines inside `planet_marivo.glb` | Natural Earth 110m | Public domain |
| `public/draco/` | Google Draco decoder, shipped with three.js | Apache 2.0 |
| `audio/*.m4a`: "Inside" and "Feelin Em" (instrumental versions) by Teeklef, plus dice, coins, card, sparkle and crowd sounds | Epidemic Sound, downloaded through the owner's account 20 Dec 2026. Not in git | **Check that the plan covers use in an app or game before public launch** |
| Other sounds | Made in code, `audio/sound.ts` | Ours |
| `figurines/*.glb`, `figurines3d.webp` | Light copies of `Figurines/`, and pictures of them for faces and the flat board | Confirm terms with the designer |
| `quicksand-bold.ttf` | Quicksand, fixed at weight 700 | OFL |
