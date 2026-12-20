import figurinesUrl from '../assets/figurines.webp'
import spacesUrl from '../assets/spaces.webp'

/** The picture of a board space, from the same sheet the board uses: 8 wide, 6 high. */
export const SpaceArt = ({ tile }: { tile: number }) => (
  <i className="space-art" style={{ backgroundImage: `url(${spacesUrl})`, backgroundPosition: `${((tile % 8) / 7) * 100}% ${(Math.floor(tile / 8) / 5) * 100}%` }} />
)
/** One figurine, or only its head and shoulders. */
export const Figurine = ({ index, face = false }: { index: number; face?: boolean }) => (
  <i className={face ? 'face' : 'figurine'} style={{ backgroundImage: `url(${figurinesUrl})`, backgroundPositionX: `${(index / 3) * 100}%` }} />
)
