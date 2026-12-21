/** Which camera the player chose for the board. */
export type CamView = 'follow' | 'seat' | 'board'

export const CAM_VIEWS: readonly CamView[] = ['follow', 'seat', 'board']
export const CAM_NAMES: Record<CamView, string> = { follow: 'Follow', seat: 'My seat', board: 'Whole board' }

/**
 * The player's own hold on the board camera, on top of the chosen view:
 * turn (drag across), tilt (drag up and down) and zoom (pinch or wheel).
 */
export const look = { yaw: 0, tilt: 1, zoom: 1, touched: 0 }

export function resetLook() {
  look.yaw = 0
  look.tilt = 1
  look.zoom = 1
  look.touched = 0
}
