import { create } from 'zustand'
import type { AnimSpec } from '../api/sprite-schemas'

interface SpriteState {
  anims: AnimSpec[]
  selectedId: string | null
  frame: number
  playing: boolean
  setAnims(anims: AnimSpec[]): void
  selectById(id: string): void
  togglePlay(): void
  scrub(frame: number): void
  advanceFrame(): void
}

const initial = {
  anims: [] as AnimSpec[],
  selectedId: null as string | null,
  frame: 0,
  playing: false,
}

function selected(s: { anims: AnimSpec[]; selectedId: string | null }): AnimSpec | undefined {
  return s.anims.find(a => a.id === s.selectedId)
}

function clamp(n: number, max: number): number {
  if (n < 0) return 0
  if (n > max) return max
  return n
}

export const useSpriteStore = create<SpriteState>((set, get) => ({
  ...initial,
  setAnims(anims) {
    const cur = get().selectedId
    const stillThere = anims.some(a => a.id === cur)
    set({ anims, selectedId: stillThere ? cur : null, frame: stillThere ? get().frame : 0 })
  },
  selectById(id) {
    if (!get().anims.some(a => a.id === id)) return
    set({ selectedId: id, frame: 0, playing: true })
  },
  togglePlay() {
    if (!get().selectedId) return
    set(s => ({ playing: !s.playing }))
  },
  scrub(frame) {
    const s = get()
    const spec = selected(s)
    if (!spec) return
    set({ frame: clamp(frame, spec.frame_count - 1), playing: false })
  },
  advanceFrame() {
    const s = get()
    const spec = selected(s)
    if (!spec) return
    const next = s.frame + 1
    if (next >= spec.frame_count) {
      if (spec.loop) set({ frame: 0 })
      else set({ frame: spec.frame_count - 1, playing: false })
    } else {
      set({ frame: next })
    }
  },
}))

export function __resetSpriteStore() {
  useSpriteStore.setState({ ...initial })
}
