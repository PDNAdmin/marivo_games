import data from './moments.json'

export type Hero = 'dowry' | 'ring' | 'jollof' | 'globe' | 'dance' | 'cake'
const all = data as unknown as Record<string, { line: string; slam?: string; hero?: Hero }>
export const momentOf = (tile: number) => all[tile] ?? { line: '' }
export const heroOf = (tile: number): Hero | undefined => all[tile]?.hero
