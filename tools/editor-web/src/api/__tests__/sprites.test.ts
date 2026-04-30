import { describe, it, expect, beforeAll, afterAll, afterEach } from 'vitest'
import { setupServer } from 'msw/node'
import { http, HttpResponse } from 'msw'
import { fetchAnims } from '../sprites'

const server = setupServer(
  http.get('/api/anims/orc', () => HttpResponse.json([
    {
      id: 'orc_idle', path: 'assets/sprites/orc/Idle.png',
      frame_w: 100, frame_h: 100, frame_count: 6, duration_ms: 600, loop: true,
      grid_cols: 6, grid_rows: 1, pick_row: 0, pick_col: 0,
    },
  ])),
  http.get('/api/anims/empty', () => HttpResponse.json([])),
  http.get('/api/anims/boom', () => new HttpResponse('oops', { status: 500 })),
)

beforeAll(() => server.listen())
afterEach(() => server.resetHandlers())
afterAll(() => server.close())

describe('fetchAnims', () => {
  it('parses successful response', async () => {
    const rows = await fetchAnims('orc')
    expect(rows).toHaveLength(1)
    expect(rows[0].id).toBe('orc_idle')
  })

  it('returns empty array for unknown kind', async () => {
    const rows = await fetchAnims('empty')
    expect(rows).toEqual([])
  })

  it('throws on server error', async () => {
    await expect(fetchAnims('boom')).rejects.toThrow()
  })
})
