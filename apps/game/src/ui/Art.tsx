import figurinesUrl from '../assets/figurines3d.webp'
import spacesUrl from '../assets/spaces.webp'
import { PIECES } from './names'

const N = PIECES.length
/** A face shows the sheet this many times as wide as the round frame. */
const ZOOM = N * 2.1

/** The picture of a board space, from the same sheet the board uses: 8 wide, 6 high. */
export const SpaceArt = ({ tile }: { tile: number }) => (
  <i className="space-art" style={{ backgroundImage: `url(${spacesUrl})`, backgroundPosition: `${((tile % 8) / 7) * 100}% ${(Math.floor(tile / 8) / 5) * 100}%` }} />
)
/** One figurine, or only its head and shoulders. */
export const Figurine = ({ index, face = false }: { index: number; face?: boolean }) => (
  <i className={face ? 'face' : 'figurine'} style={{ backgroundImage: `url(${figurinesUrl})`, backgroundSize: `${(face ? ZOOM : N) * 100}% auto`, backgroundPositionX: `${(face ? (((index + 0.5) * ZOOM) / N - 0.5) / (ZOOM - 1) : index / (N - 1)) * 100}%` }} />
)
