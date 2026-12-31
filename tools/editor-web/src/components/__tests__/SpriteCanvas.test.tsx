import { describe, it, expect } from 'vitest'
import { frameRect } from '../SpriteCanvas'
import type { AnimSpec } from '../../api/sprite-schemas'

const base: AnimSpec = {
  id: 'x', path: 'p',
  frame_w: 100, frame_h: 80,
  frame_count: 6, duration_ms: 600, loop: true,
  grid_cols: 0, grid_rows: 0, pick_row: 0, pick_col: -1,
}

describe('frameRect', () => {
  it('flat strip: column = frame, row = 0', () => {
    const r = frameRect({ ...base, grid_cols: 0, grid_rows: 0 }, 3)
    expect(r).toEqual({ sx: 300, sy: 0, sw: 100, sh: 80 })
  })

  it('row-mode grid: row = pick_row, column = frame', () => {
    const spec = { ...base, grid_cols: 6, grid_rows: 4, pick_row: 2, pick_col: -1 }
    const r = frameRect(spec, 4)
    expect(r).toEqual({ sx: 4 * 100, sy: 2 * 80, sw: 100, sh: 80 })
  })

  it('column-mode grid: column = pick_col, row = frame', () => {
    const spec = { ...base, grid_cols: 4, grid_rows: 6, pick_row: 0, pick_col: 1 }
    const r = frameRect(spec, 3)
    expect(r).toEqual({ sx: 1 * 100, sy: 3 * 80, sw: 100, sh: 80 })
  })
})
