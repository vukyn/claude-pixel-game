import { describe, it, expect, beforeEach } from 'vitest'
import { useSpriteStore, __resetSpriteStore } from '../spriteStore'
import type { AnimSpec } from '../../api/sprite-schemas'

const orcIdle: AnimSpec = {
  id: 'orc_idle', path: 'assets/sprites/orc/Idle.png',
  frame_w: 100, frame_h: 100, frame_count: 6, duration_ms: 600, loop: true,
  grid_cols: 6, grid_rows: 1, pick_row: 0, pick_col: 0,
}
const orcRun: AnimSpec = { ...orcIdle, id: 'orc_run', path: 'assets/sprites/orc/Run.png', frame_count: 8, duration_ms: 800 }

describe('spriteStore', () => {
  beforeEach(() => __resetSpriteStore())

  it('setAnims populates list and clears selection if not present', () => {
    useSpriteStore.getState().setAnims([orcIdle, orcRun])
    expect(useSpriteStore.getState().anims).toHaveLength(2)
    expect(useSpriteStore.getState().selectedId).toBeNull()
  })

  it('selectById sets selection, resets frame, plays', () => {
    useSpriteStore.getState().setAnims([orcIdle, orcRun])
    useSpriteStore.getState().selectById('orc_run')
    const s = useSpriteStore.getState()
    expect(s.selectedId).toBe('orc_run')
    expect(s.frame).toBe(0)
    expect(s.playing).toBe(true)
  })

  it('selectById ignores unknown id', () => {
    useSpriteStore.getState().setAnims([orcIdle])
    useSpriteStore.getState().selectById('orc_missing')
    expect(useSpriteStore.getState().selectedId).toBeNull()
  })

  it('togglePlay flips playing flag', () => {
    useSpriteStore.getState().setAnims([orcIdle])
    useSpriteStore.getState().selectById('orc_idle')
    expect(useSpriteStore.getState().playing).toBe(true)
    useSpriteStore.getState().togglePlay()
    expect(useSpriteStore.getState().playing).toBe(false)
  })

  it('scrub sets frame and pauses, clamps to [0, frame_count-1]', () => {
    useSpriteStore.getState().setAnims([orcIdle])
    useSpriteStore.getState().selectById('orc_idle')
    useSpriteStore.getState().scrub(3)
    expect(useSpriteStore.getState().frame).toBe(3)
    expect(useSpriteStore.getState().playing).toBe(false)
    useSpriteStore.getState().scrub(99)
    expect(useSpriteStore.getState().frame).toBe(5) // 6 frames -> max idx 5
    useSpriteStore.getState().scrub(-2)
    expect(useSpriteStore.getState().frame).toBe(0)
  })

  it('advanceFrame loops when spec.loop is true', () => {
    useSpriteStore.getState().setAnims([orcIdle])
    useSpriteStore.getState().selectById('orc_idle')
    useSpriteStore.getState().scrub(5)
    useSpriteStore.getState().advanceFrame()
    expect(useSpriteStore.getState().frame).toBe(0)
  })

  it('advanceFrame clamps and pauses on non-looping anim at last frame', () => {
    const oneShot: AnimSpec = { ...orcIdle, id: 'orc_attack', loop: false, frame_count: 4 }
    useSpriteStore.getState().setAnims([oneShot])
    useSpriteStore.getState().selectById('orc_attack')
    useSpriteStore.getState().scrub(3)
    useSpriteStore.getState().togglePlay() // resume after scrub paused us
    useSpriteStore.getState().advanceFrame()
    expect(useSpriteStore.getState().frame).toBe(3)
    expect(useSpriteStore.getState().playing).toBe(false)
  })
})
