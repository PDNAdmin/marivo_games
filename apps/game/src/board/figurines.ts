import { useGLTF, useTexture } from '@react-three/drei'
import { useMemo } from 'react'
import type { Group, Mesh, MeshStandardMaterial } from 'three'
import picturesUrl from '../assets/figurines3d.webp'
import agbada from '../assets/figurines/groom_agbada.glb'
import gele from '../assets/figurines/bride_gele.glb'
import veil from '../assets/figurines/bride_veil.glb'
import suit from '../assets/figurines/groom_suit.glb'
import cobalt from '../assets/figurines/bride_cobalt.glb'
import teal from '../assets/figurines/bride_teal.glb'
import { DRACO } from './toy'
import guestAgbada from '../assets/figurines/guest_groom_agbada.glb'
import guestGele from '../assets/figurines/guest_bride_gele.glb'
import guestVeil from '../assets/figurines/guest_bride_veil.glb'
import guestSuit from '../assets/figurines/guest_groom_suit.glb'
import guestCobalt from '../assets/figurines/guest_bride_cobalt.glb'
import guestTeal from '../assets/figurines/guest_bride_teal.glb'

/** Light copies of the designer's 3D figurines (tools/figurines/make.mjs), in the order of PIECES. 1.75 tall, facing +z. */
const FILES = [agbada, gele, veil, suit, cobalt, teal]

/** The same six, tiny and without their stands. */
const GUESTS = [guestAgbada, guestGele, guestVeil, guestSuit, guestCobalt, guestTeal]

export function useFigurine(index: number, guest = false): Group {
  const files = guest ? GUESTS : FILES
  const { scene } = useGLTF(files[index] ?? files[0]!, DRACO)
  return useMemo(() => {
    const copy = scene.clone()
    copy.traverse((o) => {
      const mesh = o as Mesh
      if (!mesh.isMesh) return
      mesh.castShadow = !guest
      const material = mesh.material as MeshStandardMaterial
      if (!material.map) return
      material.map.anisotropy = 8
      // A little light of their own, so faces read against the bright board.
      material.emissiveMap = material.map
      material.emissive.set('#ffffff')
      material.emissiveIntensity = 0.2
    })
    return copy
  }, [scene, guest])
}
/** Fetch the rest quietly, so the gallery opens at once. */
export const preloadFigurines = () => {
  // The small picture first: it stands in for any figurine that is still on its way.
  useTexture.preload(picturesUrl)
  FILES.forEach((f) => useGLTF.preload(f, DRACO))
}
