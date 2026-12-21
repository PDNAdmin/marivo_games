# Resume here

State on 21 Dec 2026, branch `game/teaser`. Nothing is pushed to GitHub. The game is online at https://marivo-play.vercel.app/?world=1 (Vercel project `marivo-play`, separate from the website).

**Online since 21 Dec, 18:00:** commit `f0e09c5` plus the slow-connection board fix (keys only on exact landing, true step counts, slower opponents, Continue on cards, centred pieces, board views). Previous version, for rollback: `npx vercel promote https://marivo-play-eyp0sb1r2-pdna-dmin.vercel.app`.

**Done on 20 Dec, evening:** instant title picture with the story playing while the 3D loads (2 to 5 s to the first tap on a slow phone connection, was about 30 s); purple and gold buttons and player cards; redrawn pictures for the 13 spaces that had none; bigger space names; the piece gallery as a stage with curtains; a full-screen Knot Key that flies to the player card; thick gold-edged cards; the winner under the arch with fireworks, petals and a certificate. Full match: 6.7 min, no errors.

**Done on 20 Dec, late:** slower dice with a close camera and the numbers shown ("3 + 4 = 7", gold flash on double 6); steps counted on screen; a 7-page How to play guide (on the planet, before the first match, and in the match menu); arrows and instant swipe on the piece screen; planet with name tags, stronger colour, and fish, flowers, birds, boats and balloon that react to taps; First Dance and Cutting the Cake scenes. Full match 7.5 min.

**Backup:** the version before these changes is still online at https://marivo-play-q7ulm6q8b-pdna-dmin.vercel.app/?world=1 (needs the Vercel login) and in git at `3060fcc`. To put it back as the main address: `npx vercel promote <that address>` in the deploy folder.

**Done before:** all 3D models (phases A to D) and the planet, story, how-to, gallery, Moments, sound, presenter tools and flat fallback, wired behind `?world=1`.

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
npm run build:game   # then copy apps/game/dist to a folder OUTSIDE the repo and deploy from there: inside the repo, "vercel link" attaches to apps/game and would upload the source
cd <that copy>
npx vercel link --yes --project marivo-play
npx vercel deploy --prod --yes
```

## Still to review
- `fabric_market`: the cloth has stripes, not the printed patterns in the reference.
- `hedge_garden`: leaves are rounded clumps.
- Story captions (`reel.json`) and Moment lines (`moments.json`): need someone who knows the customs.
- Drawn space pictures (`tools/spaces/draw.mjs`, spaces 1, 2, 3, 8, 19, 25, 28, 34, 36, 38, 39, 42, 43): stand-ins until the designer sends art.
- Dance scene and jollof steam: not yet seen clearly in a screenshot; check on the phone.
- Character lines in the gallery (`ui/names.ts`): need the owner's approval.
