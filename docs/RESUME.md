# Resume here

State on 20 Dec 2026, branch `game/teaser`. Nothing is pushed to GitHub. The game is online at https://marivo-play.vercel.app/?world=1 (Vercel project `marivo-play`, separate from the website).

**Done:** all 3D models (phases A to D) and the planet, story, how-to, gallery, Moments, sound, presenter tools and flat fallback, wired behind `?world=1`.

**Exact next step:** play one full match on a real iPhone and one on an Android phone, using the online link.

## Addresses
| Add to the address | What you get |
|---|---|
| nothing | The earlier version: box opening, home, match |
| `?world=1` | The new flow, with the new board |
| `?board=world` | The earlier flow on the new board |
| `?world=1&board=classic` | The new flow on the earlier board |
| `&demo=1` | Presenter tools |
| `&lite=1` | Flat board, no 3D. Also used by itself if 3D fails |

## Put a new version online
```
npm run build:game
cd apps/game/dist
npx vercel link --yes --project marivo-play
npx vercel deploy --prod --yes
```

## Still to review
- `fabric_market`: the cloth has stripes, not the printed patterns in the reference.
- `hedge_garden`: leaves are rounded clumps.
- Story captions (`reel.json`) and Moment lines (`moments.json`): need someone who knows the customs.
- Soft pictures on some spaces: see `PLACEHOLDERS.md`.
