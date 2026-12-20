const query = new URLSearchParams(location.search)

/** Presenter tools: ?demo=1 */
export const DEMO = query.get('demo') === '1'
/** The planet, the show-reel and the dive: ?world=1 */
export const WORLD = query.get('world') === '1'
/** The new 3D board and Wedding Town. ?board=world, and always with ?world=1 unless ?board=classic. */
export const NEW_BOARD = query.get('board') === 'world' || (WORLD && query.get('board') !== 'classic')
/** Test the picture-only version: ?lite=1 */
const FORCE_LITE = query.get('lite') === '1'

export const CALM = matchMedia('(prefers-reduced-motion: reduce)').matches

function webgl(): boolean {
  try {
    return !!document.createElement('canvas').getContext('webgl2')
  } catch {
    return false
  }
}
/** No 3D on this device, so the game uses flat pictures. */
export const NO_3D = FORCE_LITE || !webgl()
