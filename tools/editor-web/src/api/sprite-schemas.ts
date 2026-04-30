import { z } from 'zod'

export const AnimSpecSchema = z.object({
  id: z.string(),
  path: z.string(),
  frame_w: z.number().int().positive(),
  frame_h: z.number().int().positive(),
  frame_count: z.number().int().positive(),
  duration_ms: z.number().int().positive(),
  loop: z.boolean(),
  grid_cols: z.number().int().nonnegative(),
  grid_rows: z.number().int().nonnegative(),
  pick_row: z.number().int(),
  pick_col: z.number().int(),
})
export type AnimSpec = z.infer<typeof AnimSpecSchema>
