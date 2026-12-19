# Board notes

Source: `img/board.webp` (1400 x 1399, flat print artwork). Read side by side with each edge enlarged, 17 Dec 2026. Work from this file; there should be no need to reopen the image.

## Geometry
- Square Monopoly-style loop: **44 spaces** = 4 corners + 10 per side.
- START is bottom-left with an arrow pointing right. Travel is **anti-clockwise** as seen from above: bottom edge left to right, right edge upward, top edge right to left, left edge downward.
- Labels face outward: each side reads upright from its own edge.
- Corners are about 14.7% of the board width; each side space is about 7%.

## Spaces in order
"Printed instruction" is verbatim. A dash means **only a title and picture are printed, with no instruction**.

| # | Space | Type | Printed instruction |
|---|---|---|---|
| 0 | **START** | corner | (arrow) |
| | **Introduction & Engagement (pink, bottom)** | | |
| 1 | Family Name Search | pay | PAY ₦50K |
| 2 | Letter of Intent | none | - |
| 3 | Bring the Bridal List | none | - |
| 4 | Wine Carrying | pay | PAY ₦1K FOR A BOTTLE OF WINE |
| 5 | Blessing Time | blessing | (card icon) |
| 6 | Prostration Galore | none | - |
| 7 | Dowry | move | SKIP TO RECEPTION |
| 8 | Pre-Wedding Class | pay + skip | PAY ₦35K • MISS A TURN |
| 9 | Kamu Time Ile Oko Ya | none | - |
| 10 | Wedding Wahala | wahala | (card icon) |
| 11 | **VENUE SECURED** | corner key | PICK A CARD |
| | **Wedding Ceremony (blue, right)** | | |
| 12 | Wedding Wahala | wahala | (card icon) |
| 13 | Bridal Entry with Father | none | - |
| 14 | Bridal Train To "Bad" | challenge | TELL US WHO IS NOT INVITED TO YOUR *(text stops here)* |
| 15 | Wedding Wahala | wahala | (card icon) |
| 16 | Groom's Men on Point | challenge | WHO IS THE BEST LOOKING PLAYER? |
| 17 | Blessing Time | blessing | (card icon) |
| 18 | Put a Ring on It | key? | CARD CAN BE TRADED AT ₦400K MIN / RING SECURED |
| 19 | Zenche | challenge | GET A PRAYER FROM A PLAYER OF CHOICE |
| 20 | You May Kiss the Bride | none | - |
| 21 | Couples Picture Time | challenge | SNAP A SELFIE WITH THE PLAYER NEXT TO YOU |
| 22 | **HOLY BOOK** | corner key | PICK A CARD |
| | **Reception (green, top)** | | |
| 23 | Blessing Time | blessing | (card icon) |
| 24 | The Couple's Grand Entry | none | - |
| 25 | Naija Jollof Rice Time | none | - |
| 26 | Cutting the Cake | none | - |
| 27 | First Dance: Naira Rain | collect | COLLECT ₦10K FROM EVERY PLAYER |
| 28 | Love Is in the Air | challenge or pay | CRUSH REVEAL OR DROP ₦25K |
| 29 | Blessing Time | blessing | (card icon) |
| 30 | Bouquet Toss | challenge | TELL US WHOSE WEDDING IS NEXT? |
| 31 | After Party: Oldies Depart | collect | COLLECT ₦10K FROM EVERY PLAYER |
| 32 | Wedding Wahala | wahala | (card icon) |
| 33 | **OFFICIANT SECURED** | corner key | PICK A CARD |
| | **Honeymoon (orange, left)** | | |
| 34 | DND: Just Married | pay | PAY ₦45K |
| 35 | Wedding Wahala | wahala | (card icon) |
| 36 | Dream Honeymoon Destination? | challenge | SHARE WITH PLAYERS |
| 37 | Blessing Time | blessing | (card icon) |
| 38 | Let's Stay Here All Day | pay | PAY ₦100K |
| 39 | Don't Sleep...Yet | none | - |
| 40 | This Is the Life, Don't Wake Me Up | none | - |
| 41 | Wedding Wahala | wahala | (card icon) |
| 42 | Leaving? Sadly, Yes | none | - |
| 43 | Just Like That... We're Back | lose keys | DROP ALL YOUR WINNING CARDS |

Totals: 5 Blessing Time, 6 Wedding Wahala, 3 key corners, START, 12 with no instruction, 17 with one.
Cross-check: the site's walk-through (3 + 2 = 5 lands on Blessing Time) matches space 5.

## Money printed on the board
Pay: ₦50K, ₦1K, ₦35K, ₦45K, ₦100K, optional ₦25K. Collect: ₦10K per other player, twice. Nothing else pays out, so with ₦710,000 each, most of the economy depends on the unseen cards.

## Colours (sampled from the print)
| Use | Board | Website token |
|---|---|---|
| Introduction & Engagement | #F033A2 | `--pink` #EA5297 |
| Wedding Ceremony | #3FC2F3 | `--blue` #00B6ED |
| Reception | #66C74D | `--green` #75B94E |
| Honeymoon | #F67A37 | `--orange` #F28A3D |
| Blessing Time spaces | #9AD740 lime | - |
| Wedding Wahala spaces | #F03738 | `--red` #D63E43 |
| Ring | #FAD917 | `--yellow` #FFCE3A |
| Board centre | #F9F5E4 cream | - |

Corners are gradients blending the two neighbouring stage colours around a white panel with one rounded outer corner. Blessing lime and Reception green are close: keep them distinguishable in 3D.

## Motifs and layout of the centre
- Cream field, MARIVO sticker logo in the middle.
- Dashed card slots: Wedding Wahala upper right (red), Blessing Time lower left (green).
- Red coral beads (top), gold diamond ring (left), lime aso-oke style bow (right), blue ribbon (lower right), two raised orange hands (bottom). QR code "Learn more" lower right.
- Style: flat vector, thick black outlines, bold fills. Each space has a coloured header with a white upward chevron.
- Space pictures worth echoing as 3D props: family tree on a banner, scroll letter, oval mirror list, woman in gele with wine, men prostrating, dowry table of cash, chalkboard, aso-ebi crowd, bridal train, groomsmen in navy, wedding bands, jollof plate, tiered cake, dancing couple, heart, door hanger, alarm clock at 4:30, plane.
- The Honeymoon pictures at 34, 38, 40 and 42 are pixelated in this file. Get print-resolution art if they are to be used.

## Open questions (need a human or client answer before M1 finishes)
**Cards (blocking)**
1. Text and amounts for every Blessing Time and Wedding Wahala card. None exist in the repo, the rulebook or the two videos; only card backs do.
2. How the 40 cards split between Knot Key, Blessing Time and Wedding Wahala.
3. Copies of each Knot Key. The video shows a player holding two Ring Secured, so duplicates of at least Ring seem intended. `CLAUDE.md` assumes 2 per corner key.

**Spaces**
4. #18 Put a Ring on It: does landing here grant Ring Secured? The rulebook says Ring comes only from the Blessing deck. Is ₦400K the minimum price for selling a Ring to another player, or the price to buy it here?
5. #43: does "winning cards" mean all Knot Keys held? Do they go back to the bank and the Blessing deck?
6. #7 Dowry: does "Skip to Reception" go to #23, and is that space (a Blessing Time) then played? Does the player miss Venue and Holy Book?
7. **Settled by the rulebook (p.4):** players follow the instruction on the space. The 12 spaces with none do nothing.
8. #14: the printed sentence is cut off. "...invited to your wedding"?
9. Social spaces (#14, 16, 19, 21, 28, 30, 36): is there any reward or penalty, and which get a vote? Only #28 prints a cost for refusing.
10. **Settled by the rulebook (p.5):** landing on a corner means the Banker awards that corner's key. No draw.

**Players and money**
11. **Settled by the rulebook (cover, p.2):** 2 to 5 players. The proposal's 2 to 4 with a room cap of 6 is a deviation to confirm with the client.
12. If a player cannot pay ₦10K to a collector (#27, #31), does the collector get what is left?
