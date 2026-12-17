import { create } from 'zustand'

interface Settings {
  spinning: boolean
  toggleSpin: () => void
}

/** Placeholder store proving the wiring. M2 adds the snapshot and event queue. */
export const useSettings = create<Settings>((set) => ({
  spinning: true,
  toggleSpin: () => set((s) => ({ spinning: !s.spinning })),
}))
