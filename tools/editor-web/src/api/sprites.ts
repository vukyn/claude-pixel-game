import { z } from 'zod'
import { AnimSpecSchema, type AnimSpec } from './sprite-schemas'

class ApiError extends Error {
  constructor(public status: number, message: string) { super(message) }
}

export async function fetchAnims(kind: string): Promise<AnimSpec[]> {
  const res = await fetch(`/api/anims/${encodeURIComponent(kind)}`, {
    headers: { Accept: 'application/json' },
  })
  if (!res.ok) throw new ApiError(res.status, await res.text())
  return z.array(AnimSpecSchema).parse(await res.json())
}

export function spriteUrl(path: string): string {
  // server stores paths like "assets/sprites/orc/Idle.png" — turn into "/assets/sprites/orc/Idle.png"
  if (path.startsWith('/')) return path
  if (path.startsWith('assets/')) return `/${path}`
  return `/assets/${path}`
}
