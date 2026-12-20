/**
 * Draws the pictures for the spaces that have no original art, in the style of the designer's pictures (flat colour, thin dark line).
 * Writes <number>.png (768 px) into the folder given. Needs sharp: node draw.mjs <out folder>
 * All of these are stand-ins until the designer supplies art. See docs/PLACEHOLDERS.md.
 */
import sharp from 'sharp'
const out = process.argv[2]
const INK = '#1d1033'
const wrap = (body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="768" height="768"><defs>
<linearGradient id="gold" x2=".7" y2="1"><stop stop-color="#FFE48A"/><stop offset=".5" stop-color="#F2B93B"/><stop offset="1" stop-color="#C6841B"/></linearGradient>
<linearGradient id="paper" x2=".4" y2="1"><stop stop-color="#FFFDF4"/><stop offset="1" stop-color="#F4E3BD"/></linearGradient>
<linearGradient id="wood" y2="1" x2="0"><stop stop-color="#B8703A"/><stop offset="1" stop-color="#7C4422"/></linearGradient>
<linearGradient id="night" y2="1" x2="0"><stop stop-color="#3B2A78"/><stop offset="1" stop-color="#22164E"/></linearGradient>
<linearGradient id="orange" y2="1" x2=".4"><stop stop-color="#FF9A4D"/><stop offset="1" stop-color="#E25A1C"/></linearGradient>
<linearGradient id="sky" y2="1" x2="0"><stop stop-color="#FF7B54"/><stop offset=".6" stop-color="#FFB84D"/><stop offset="1" stop-color="#FFE28A"/></linearGradient>
<linearGradient id="sea" y2="1" x2="0"><stop stop-color="#38C6E8"/><stop offset="1" stop-color="#167DB0"/></linearGradient>
</defs><g stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">${body}</g></svg>`
const heart = (x, y, s, fill = '#E8242F', extra = '') => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 30C-34 8-40-8-34-22-27-37-8-36 0-20 8-36 27-37 34-22 40-8 34 8 0 30Z" fill="${fill}" stroke-width="${4 / s}" ${extra}/>`
const flower = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})" stroke-width="${2.5 / s}">${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="0" cy="-9" rx="7" ry="9" fill="${c}" transform="rotate(${a})"/>`).join('')}<circle r="5" fill="#FFCE3A"/></g>`
const leaf = (x, y, r, s = 1, c = '#4FA64A') => `<path transform="translate(${x} ${y}) rotate(${r}) scale(${s})" d="M0 0C6-12 24-14 34 0 24 12 6 12 0 0Z" fill="${c}" stroke-width="2.5"/>`
const person = (x, y, skin, cloth, cap) => `<g transform="translate(${x} ${y})" stroke-width="3"><circle r="20" fill="url(#gold)"/><circle r="15.500" fill="#FFF6DE" stroke="none"/><path d="M-13 9C-11-1 11-1 13 9 9 15-9 15-13 9Z" fill="${cloth}" stroke-width="2"/><circle cy="-3" r="7" fill="${skin}" stroke-width="2"/><path d="M-8-5C-8-15 8-15 8-5Z" fill="${cap}" stroke-width="2"/></g>`
const lines = (x, y, w, n, gap = 13) => Array.from({ length: n }, (_, i) => `<path d="M${x} ${y + i * gap}h${i === n - 1 ? w * 0.6 : w}" stroke="#A98C5B" stroke-width="4"/>`).join('')

const ART = {
  // Family Name Search: a family tree
  1: `<path d="M118 238C124 196 112 176 88 150M138 238C132 196 146 176 170 150M128 236V120" fill="none" stroke="${INK}" stroke-width="22"/><path d="M118 238C124 196 112 176 88 150M138 238C132 196 146 176 170 150M128 236V120" fill="none" stroke="#8A4E27" stroke-width="14"/><path d="M96 240h64" stroke-width="10" stroke="#5E9C46"/>
   <path d="M128 10C164 4 186 24 190 42 226 42 246 72 236 100 252 132 226 166 190 160 168 178 92 178 66 160 30 166 4 132 20 100 10 72 30 42 66 42 70 24 92 4 128 10Z" fill="#6DB84F"/><path d="M44 74c10-12 22-14 32-10M180 64c14-4 26 2 34 14M58 138c10 8 22 8 30 2" fill="none" stroke="#4B8F38" stroke-width="5"/>
   <path d="M128 58V128M74 88H182M74 88V112M182 88V112" fill="none" stroke="#FFE9A8" stroke-width="5"/>
   ${person(128, 44, '#7A4A2C', '#EA5297', '#352665')}${person(74, 84, '#6B3F24', '#3FC2F3', '#F67A37')}${person(182, 84, '#8A5632', '#F67A37', '#D63E43')}${person(62, 134, '#7A4A2C', '#9AD740', '#1D6B8F')}${person(128, 118, '#5F371F', '#FFCE3A', '#EA5297')}${person(194, 134, '#7A4A2C', '#B18CFF', '#2E7D4F')}`,
  // Letter of Intent: a sealed letter
  2: `<path d="M50 24 190 10 204 150 64 164Z" fill="url(#paper)"/><g transform="rotate(-5.700 126 70)">${lines(74, 46, 100, 5, 17)}</g>
   <path d="M22 112 128 178 234 112V228C234 234 230 238 224 238H32C26 238 22 234 22 228Z" fill="#F7C9DC"/><path d="M24 236 104 164M232 236 152 164" fill="none" stroke-width="3.500"/><path d="M22 112 128 190 234 112" fill="#EA5297" fill-opacity=".9"/>
   <circle cx="128" cy="186" r="27" fill="#C9202B"/><circle cx="128" cy="186" r="20" fill="none" stroke="#8E1019" stroke-width="3"/>${heart(128, 189, 0.36, '#FFE48A', 'stroke="none"')}
   <path d="M196 22C222 2 242 14 246 10 244 44 216 62 190 66Z" fill="#3FC2F3"/><path d="M240 14 172 92" stroke-width="5"/>`,
  // Bring the Bridal List: a long list on a scroll
  3: `<path d="M62 34H204V206C204 226 190 234 174 234H60" fill="url(#paper)"/><path d="M62 34C62 18 40 14 36 30 34 42 46 46 62 44V212C62 232 44 240 34 230 26 220 34 208 48 210H160C158 226 164 234 176 234 192 234 204 224 204 206" fill="url(#paper)"/><path d="M62 34C62 18 82 16 96 16H214C230 16 234 34 224 42 218 47 208 46 204 44V34Z" fill="#EBD3A0"/>
   ${[0, 1, 2, 3].map((i) => `<rect x="78" y="${62 + i * 34}" width="22" height="22" rx="5" fill="#fff" stroke-width="3.500"/><path d="m82 ${73 + i * 34} 6 7 12-16" fill="none" stroke="${i < 3 ? '#3C9A3A' : 'none'}" stroke-width="5"/><path d="M112 ${73 + i * 34}h${[70, 54, 64, 46][i]}" stroke="#A98C5B" stroke-width="6"/>`).join('')}
   ${flower(206, 196, 1.5, '#EA5297')}${flower(224, 162, 1.05, '#F67A37')}${leaf(176, 214, 150, 1)}`,
  // Pre-Wedding Class: the board, with books and an apple-free desk
  8: `<rect x="16" y="22" width="224" height="150" rx="10" fill="url(#wood)"/><rect x="30" y="36" width="196" height="122" rx="4" fill="#24523F"/>
   <g fill="none" stroke="#F4F7E6" stroke-width="5"><circle cx="92" cy="82" r="19"/><circle cx="120" cy="82" r="19"/><path d="M152 70h52M152 88h36"/><path d="M52 128h72M52 142h40"/></g>${heart(180, 130, 0.5, 'none', 'stroke="#FF9AC4"')}
   <path d="M36 172 20 238M220 172 236 238" stroke-width="12" stroke="${INK}"/><path d="M36 172 20 238M220 172 236 238" stroke-width="6" stroke="#8A4E27"/>
   <rect x="74" y="212" width="112" height="24" rx="5" fill="#EA5297"/><path d="M84 216h92" stroke="#FFD3E6" stroke-width="4"/><rect x="84" y="190" width="96" height="22" rx="5" fill="#3FC2F3"/><path d="M92 206h80" stroke="#fff" stroke-width="5"/><rect x="152" y="158" width="36" height="9" rx="4" fill="#F7F7F6" stroke-width="3"/>`,
  // Zenche: two open hands around a heart
  19: `<g stroke="#F2B93B" stroke-width="6">${[-64, -40, -16, 8, 32, 56].map((a) => `<path d="M128 22V4" transform="rotate(${a + 4} 128 100)"/>`).join('')}</g>${heart(128, 86, 1.5)}<path d="M98 66c2-12 12-17 20-14" fill="none" stroke="#FF9AA0" stroke-width="6"/>
   <g id="h"><path d="M8 236V186L40 176 66 196 112 236Z" fill="#3B2A78"/><path d="M14 200 42 190 70 212" fill="none" stroke="#F2B93B" stroke-width="5"/><path d="M36 182C30 160 22 138 30 130 38 124 46 134 52 150L64 160C76 156 92 164 108 170 122 175 126 190 112 194 124 198 124 212 108 212H92C74 212 52 206 36 182Z" fill="#8A5632"/><path d="M62 162C70 172 82 178 96 180M92 194 112 194" fill="none" stroke-width="3"/></g>
   <g transform="matrix(-1 0 0 1 256 0)"><path d="M8 236V186L40 176 66 196 112 236Z" fill="#EA5297"/><path d="M14 200 42 190 70 212" fill="none" stroke="#F2B93B" stroke-width="5"/><path d="M36 182C30 160 22 138 30 130 38 124 46 134 52 150L64 160C76 156 92 164 108 170 122 175 126 190 112 194 124 198 124 212 108 212H92C74 212 52 206 36 182Z" fill="#6B3F24"/><path d="M62 162C70 172 82 178 96 180M92 194 112 194" fill="none" stroke-width="3"/></g>`,
  // Naija Jollof Rice Time: a full plate
  25: `<g fill="none" stroke="#fff" stroke-width="12">${[84, 128, 172].map((x) => `<path d="M${x} 66c-12-14 12-22 0-40"/>`).join('')}</g><g fill="none" stroke="#E8A36A" stroke-width="6">${[84, 128, 172].map((x) => `<path d="M${x} 66c-12-14 12-22 0-40"/>`).join('')}</g>
   <ellipse cx="128" cy="190" rx="118" ry="42" fill="#F7F7F6"/><ellipse cx="128" cy="184" rx="94" ry="30" fill="#DDE7F2" stroke-width="3"/>
   <path d="M42 182C44 128 82 84 130 84S214 128 216 182C196 204 62 204 42 182Z" fill="#E8551B"/><path d="M60 164C70 122 98 98 128 98" fill="none" stroke="#FF8F45" stroke-width="10"/>
   <g stroke="#FFB25E" stroke-width="5">${[[82, 150], [100, 126], [122, 144], [144, 116], [112, 172], [150, 152], [84, 178], [134, 186], [168, 182], [128, 112], [166, 134]].map(([x, y], i) => `<path d="m${x} ${y} ${i % 2 ? 9 : 7} ${i % 3 ? -6 : 5}"/>`).join('')}</g>
   ${[[70, 168], [150, 170], [104, 152], [138, 132]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="5.500" fill="${i % 2 ? '#5BB446' : '#FFCE3A'}" stroke-width="2"/>`).join('')}
   <path d="M150 178C150 150 176 138 196 148 218 158 216 186 194 194 172 200 152 194 150 178Z" fill="#9A4E1C"/><path d="M164 168c6-10 18-14 28-9" fill="none" stroke="#D98642" stroke-width="5"/><path d="M152 186 132 200" stroke-width="13"/><path d="M152 186 132 200" stroke="#FFF3DC" stroke-width="6"/>
   ${[[62, 190, -14], [84, 200, 8], [108, 203, -4]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="17" ry="9" transform="rotate(${r} ${x} ${y})" fill="#F2B23A" stroke-width="3"/>`).join('')}${leaf(118, 88, -40, 0.9)}${leaf(128, 88, -120, 0.9)}`,
  // Love Is in the Air
  28: `${heart(176, 74, 1.15, '#F58FBB')}${heart(106, 148, 2.5)}<path d="M52 124c0-28 18-40 36-34" fill="none" stroke="#FF9AA0" stroke-width="10"/>${heart(216, 178, 0.6, '#FFCE3A')}`,
  // DND: Just Married: a door hanger
  34: `<g transform="rotate(-7 128 128)"><path d="M74 24H182C192 24 198 30 198 40V226C198 236 192 242 182 242H74C64 242 58 236 58 226V92L92 80A37 37 0 1 0 92 48L58 60V40C58 30 64 24 74 24Z" fill="url(#orange)"/><rect x="72" y="118" width="112" height="108" rx="8" fill="#FFF6DE" stroke-width="3"/>${heart(110, 150, 0.62)}${heart(146, 150, 0.62, '#EA5297')}<g fill="none" stroke-width="3.500"><path d="M88 188h80M98 206h60" stroke-width="7"/></g></g>`,
  // Dream Honeymoon Destination?: a globe with a pin
  36: `<circle cx="116" cy="146" r="96" fill="url(#sea)"/><path d="M92 70C116 58 150 74 152 96 172 100 178 118 164 136 158 160 148 196 130 200 114 196 118 168 108 156 84 158 66 144 70 122 60 100 74 78 92 70Z" fill="#6DB84F"/><path d="M28 120C40 116 50 126 46 138 42 150 30 152 22 150M186 184c10-8 18-4 18 0" fill="#6DB84F"/><path d="M42 98C54 74 76 60 92 56" fill="none" stroke="#BDEFFA" stroke-width="7"/>
   <path d="M186 138C160 104 146 84 146 60A40 40 0 0 1 226 60C226 84 212 104 186 138Z" fill="#E8242F"/><circle cx="186" cy="60" r="18" fill="#fff"/><path d="M180 54c0-9 13-9 13 0 0 6-7 6-7 11M186 71v.500" fill="none" stroke-width="5"/>`,
  // Let's Stay Here All Day: sunset, palm and two chairs
  38: `<clipPath id="r"><circle cx="128" cy="128" r="112"/></clipPath><circle cx="128" cy="128" r="112" fill="url(#sky)"/><g clip-path="url(#r)"><circle cx="116" cy="132" r="44" fill="#FFF3B0" stroke="none"/><rect x="0" y="136" width="256" height="60" fill="url(#sea)"/><path d="M92 152h52M102 166h32M60 178h44" stroke="#FFF3B0" stroke-width="5"/><path d="M0 200C60 176 190 180 256 196V256H0Z" fill="#F6D693"/></g>
   <path d="M196 204C200 160 194 116 180 82" fill="none" stroke-width="15"/><path d="M196 204C200 160 194 116 180 82" fill="none" stroke="#8A4E27" stroke-width="8"/>${[-200, -160, -115, -60, -15, 25].map((r) => leaf(180, 82, r, 1.75, '#3F9C4B')).join('')}
   <g stroke-width="4"><path d="M62 216 92 206 122 216 92 228Z" fill="#EA5297"/><path d="M62 216 50 182 78 174 92 206Z" fill="#F58FBB"/><path d="M116 222 146 212 176 222 146 234Z" fill="#3B2A78"/><path d="M116 222 104 188 132 180 146 212Z" fill="#6A55B8"/></g><circle cx="128" cy="128" r="112" fill="none"/>`,
  // Don't Sleep...Yet
  39: `<rect x="14" y="64" width="228" height="136" rx="26" fill="url(#night)"/><rect x="32" y="82" width="192" height="100" rx="14" fill="#0E0825"/><path d="M50 200 42 222M206 200 214 222" stroke-width="12"/><path d="M46 92h100" stroke="#fff" stroke-opacity=".18" stroke-width="6"/>
   <g fill="none" stroke="#FF6A2B" stroke-width="10"><path d="M54 106V132H84M84 106V160"/><path d="M122 106H150V160H122M128 133H150"/><path d="M172 106H200V160H172Z"/></g><circle cx="103" cy="121" r="5.500" fill="#FF6A2B" stroke="none"/><circle cx="103" cy="147" r="5.500" fill="#FF6A2B" stroke="none"/>
   <path d="M206 12a30 30 0 1 0 26 44 26 26 0 0 1-26-44Z" fill="#FFCE3A"/><path d="m36 40 4-10 4 10 10 4-10 4-4 10-4-10-10-4Z" fill="#FFCE3A" stroke-width="3"/>`,
  // Leaving? Sadly, Yes
  42: `<path d="M94 62V36C94 26 100 20 110 20H146C156 20 162 26 162 36V62" fill="none" stroke-width="18"/><path d="M94 62V36C94 26 100 20 110 20H146C156 20 162 26 162 36V62" fill="none" stroke="#FFCE3A" stroke-width="9"/><rect x="20" y="60" width="216" height="166" rx="26" fill="url(#orange)"/><path d="M62 60V226M194 60V226" stroke-width="20"/><path d="M62 62V224M194 62V224" stroke="#7C4422" stroke-width="12"/><g fill="url(#gold)" stroke-width="3"><rect x="50" y="128" width="24" height="20" rx="4"/><rect x="182" y="128" width="24" height="20" rx="4"/></g>${heart(116, 122, 0.75, '#EA5297')}<g transform="rotate(12 146 180)"><rect x="112" y="164" width="60" height="34" rx="5" fill="#3FC2F3" stroke-width="3"/><path d="M120 190 134 174 144 184 152 176 164 190" fill="none" stroke="#fff" stroke-width="4"/></g><path d="M32 232v8M224 232v8" stroke-width="12"/>`,
  // Just Like That... We're Back
  43: `<g fill="#fff" stroke="#BFD6E6"><path d="M14 208C4 190 24 178 36 186 44 168 72 170 76 188 92 186 96 206 84 210Z"/><path d="M168 70C160 56 176 46 186 52 194 38 218 42 220 56 234 56 236 70 226 72Z"/></g>
   <g transform="rotate(-24 128 128) translate(14 12) scale(.9)"><path d="M112 118 60 40H88L158 112Z" fill="#B8C4DA"/><path d="M18 92H42L62 122H34Z" fill="#EA5297"/><path d="M30 116H188C220 116 244 130 244 142S220 166 188 166H70C48 166 34 146 30 116Z" fill="#FBFAF6"/><path d="M34 138H242C242 154 220 166 188 166H70C50 166 38 152 34 138Z" fill="#EA5297" stroke="none"/><path d="M30 116H188C220 116 244 130 244 142S220 166 188 166H70C48 166 34 146 30 116Z" fill="none"/><path d="M206 120C218 123 230 129 237 135H206Z" fill="#3FC2F3" stroke-width="3"/><g fill="#3FC2F3" stroke-width="2.500">${[76, 98, 120, 142, 164].map((x) => `<circle cx="${x}" cy="129" r="5.500"/>`).join('')}</g><path d="M106 148 48 232H80L160 152Z" fill="#DDE5F1"/></g>`,
}
for (const [i, body] of Object.entries(ART)) await sharp(Buffer.from(wrap(body))).png().toFile(`${out}/${i}.png`)
