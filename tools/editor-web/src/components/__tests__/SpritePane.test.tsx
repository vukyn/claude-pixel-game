import { describe, it, expect, beforeEach, beforeAll, afterAll, afterEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import { setupServer } from 'msw/node'
import { http, HttpResponse } from 'msw'
import { SpritePane } from '../SpritePane'
import { __resetSpriteStore, useSpriteStore } from '../../state/spriteStore'

const animsPayload = [
  { id: 'orc_idle', path: 'assets/sprites/orc/Idle.png',
    frame_w: 100, frame_h: 100, frame_count: 6, duration_ms: 600, loop: true,
    grid_cols: 6, grid_rows: 1, pick_row: 0, pick_col: 0 },
  { id: 'orc_run', path: 'assets/sprites/orc/Run.png',
    frame_w: 100, frame_h: 100, frame_count: 8, duration_ms: 800, loop: true,
    grid_cols: 8, grid_rows: 1, pick_row: 0, pick_col: 0 },
]

const server = setupServer(
  http.get('/api/anims/orc', () => HttpResponse.json(animsPayload)),
)

beforeAll(() => server.listen())
afterEach(() => server.resetHandlers())
afterAll(() => server.close())
beforeEach(() => __resetSpriteStore())

describe('SpritePane', () => {
  it('loads anims for kind and renders list', async () => {
    render(<SpritePane kind="orc" selectedAnim={null} />)
    await waitFor(() => expect(screen.getByText('orc_idle')).toBeInTheDocument())
    expect(screen.getByText('orc_run')).toBeInTheDocument()
  })

  it('auto-selects spec.anim when selectedAnim prop changes', async () => {
    const { rerender } = render(<SpritePane kind="orc" selectedAnim={null} />)
    await waitFor(() => expect(useSpriteStore.getState().anims).toHaveLength(2))
    rerender(<SpritePane kind="orc" selectedAnim="orc_run" />)
    await waitFor(() => expect(useSpriteStore.getState().selectedId).toBe('orc_run'))
    expect(useSpriteStore.getState().frame).toBe(0)
    expect(useSpriteStore.getState().playing).toBe(true)
  })

  it('ignores selectedAnim that does not exist in registry', async () => {
    const { rerender } = render(<SpritePane kind="orc" selectedAnim={null} />)
    await waitFor(() => expect(useSpriteStore.getState().anims).toHaveLength(2))
    rerender(<SpritePane kind="orc" selectedAnim="orc_unknown" />)
    // selectedId remains null because store.selectById guards on existence
    expect(useSpriteStore.getState().selectedId).toBeNull()
  })
})
