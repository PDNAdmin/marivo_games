# Asset review

Reviewed 20 Dec 2026. "Before" is Codex's work, untouched in `marivo-world-images/` and copied to `_codex_originals/` on this computer. Compare everything in `previews/contact_sheet.jpg`.

**Shared checks on Codex's set:** all meshes were already triangles with no loose or duplicate faces, normals pointed outward, origins and scale were right, names were lowercase, and all files loaded in three.js. The problems were missing parts, flat colour and materials.

**What every model got:** separate gold (metal), leaf (matte) and fabric materials, stone paving, and soft contact shadows baked into the vertex colours. Extra shades are mixes of two palette colours.

| Model | Status | Why | Triangles before | Triangles now | Budget | Draw calls | KB | Result |
|---|---|---|---|---|---|---|---|---|
| wedding_town | FINISH | Good shapes. Missing the four zone-coloured sectors, gold was not metal, leaves looked like jelly, no contact shadows, orange trunks, roof was one flat cone | 14660 | 12660 | 15000 | 21 | 108 | Done |
| fountain | FINISH | Water was almost black, stone had no paving or contact shadows | 5188 | 4492 | 6000 | 3 | 43 | Done |
| board_ring | NEW | Codex had not made it | none | 8792 | 25000 | 55 | 132 | Done |
| wedding_town_lod | REBUILD | It existed only inside the planet, one glowing material that washed out every colour. Not salvageable as a file of its own, so it was made again from the town at 1,884 triangles | none | 1884 | 2000 | 4 | 17 | Done |
| planet_marivo | FINISH, land rebuilt | Anchors, ocean, clouds and atmosphere kept. The land was hand-drawn and nearly white, so it now uses Natural Earth outlines. Ocean had no shallow ring. 16 cloud nodes are now one | 17179 | 26750 | 33500 | 11 | 171 | Done. Landmarks are placed by the game |
| hedge_garden | FINISH | Hedge looked like green jelly, gazebo too small, path was mostly gold | 5826 | 5866 | 6000 | 3 | 51 | NEEDS REVIEW: leaves are rounded clumps, not single leaves |
| party_stage | FINISH | Speaker tower was solid gold, floor was bare | 5436 | 5260 | 6000 | 4 | 43 | Done |
| fabric_market | FINISH | Dark and hard to read, too much gold on the dress and stall posts | 5978 | 5970 | 6000 | 4 | 67 | NEEDS REVIEW: the cloth has stripes, not the printed patterns of the reference |
| stadium | FINISH | Trophy had the wrong outline, seating had no aisles | 5838 | 5878 | 6000 | 3 | 48 | Done |
| quest_trail | FINISH | Hill was glossy plastic, path had no stones | 5978 | 5862 | 6000 | 9 | 53 | Done |
| balloon | NEW | Phase D | none | 356 | 1500 | 3 | 6 | Done |
| trophy | NEW | Phase D | none | 992 | 1500 | 2 | 7 | Done |
| jollof_pot | NEW | Phase D | none | 1486 | 1500 | 3 | 13 | Done |

The draw calls above are for the files as exported. The game joins parts that share a surface: the 44 board tiles become 1 draw call, and the six locked landmarks become 3 to 5 together.

**Budgets:** board 8,792 + town 12,660 + one landmark (up to 5,970) is about 27,500 triangles, well under the 120,000 limit.

**Differences from the brief**
- The board is in the game's own units (13.2 wide), so nothing has to be scaled.
- Wedding Town is 1.6 wide, as Codex made it, and the game scales it.
- "Palette only" is kept by mixing: leaf is green and teal, tan is cream and orange, skin is orange and indigo.

**Rebuild:** `blender -b --factory-startup -P apps/game/tools/blender/build.py -- wedding_town`. Build `wedding_town_lod planet_marivo` together, because the planet carries the small town.

**3D figurines (`Figurines/`):** IN THE GAME, all six. `tools/figurines/make.mjs` makes light copies: 29,000 to 35,000 triangles and 263 to 640 KB each, from 139,000 to 737,000 triangles and 8 to 18 MB. Faces keep the most detail. The originals are untouched.

With four pieces the scene is about 155,000 triangles, over the 120,000 in the brief. It still ran at about 60 frames a second in Chrome on this laptop. Not tried on a phone.

**20 Dec, second pass:** `wedding_town` was rebuilt after `03-wedding-town.png` at about 55,000 triangles, well over the first 15,000 budget, for the presentation. Its ten guests are tiny copies of the designer's figurines (about 4,000 triangles each, `make.mjs guests`).
