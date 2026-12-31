import { useEffect, useRef } from 'react'
import type { AnimSpec } from '../api/sprite-schemas'
import { spriteUrl } from '../api/sprites'

export interface FrameRect { sx: number; sy: number; sw: number; sh: number }

export function frameRect(spec: AnimSpec, frame: number): FrameRect {
  const { frame_w, frame_h, grid_cols, grid_rows, pick_row, pick_col } = spec
  let col = 0, row = 0
  if (grid_cols > 0 && grid_rows > 0) {
    if (pick_col >= 0) { col = pick_col; row = frame }
    else { col = frame; row = pick_row }
  } else {
    col = frame; row = 0
  }
  return { sx: col * frame_w, sy: row * frame_h, sw: frame_w, sh: frame_h }
}

interface Props {
  spec: AnimSpec
  frame: number
  playing: boolean
  onAdvance: () => void
  scale?: number
}

export function SpriteCanvas({ spec, frame, playing, onAdvance, scale = 2 }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const imgRef = useRef<HTMLImageElement | null>(null)
  const lastIdRef = useRef<string | null>(null)
  const lastTickRef = useRef<number>(0)
  const rafRef = useRef<number | null>(null)

  // Load image when anim changes.
  useEffect(() => {
    if (lastIdRef.current === spec.id && imgRef.current) return
    const img = new Image()
    img.src = spriteUrl(spec.path)
    img.onload = () => { imgRef.current = img; draw() }
    img.onerror = () => { imgRef.current = null; drawError() }
    lastIdRef.current = spec.id
  }, [spec.id, spec.path])

  // Redraw on frame change.
  useEffect(() => { draw() }, [spec, frame])

  // RAF loop for play.
  useEffect(() => {
    if (!playing) {
      if (rafRef.current != null) cancelAnimationFrame(rafRef.current)
      rafRef.current = null
      return
    }
    const perFrameMs = spec.duration_ms / spec.frame_count
    lastTickRef.current = performance.now()
    const tick = (now: number) => {
      if (now - lastTickRef.current >= perFrameMs) {
        lastTickRef.current = now
        onAdvance()
      }
      rafRef.current = requestAnimationFrame(tick)
    }
    rafRef.current = requestAnimationFrame(tick)
    return () => {
      if (rafRef.current != null) cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    }
  }, [playing, spec.id, spec.duration_ms, spec.frame_count, onAdvance])

  function draw() {
    const c = canvasRef.current; if (!c) return
    const ctx = c.getContext('2d'); if (!ctx) return
    c.width = spec.frame_w * scale
    c.height = spec.frame_h * scale
    ctx.imageSmoothingEnabled = false
    ctx.clearRect(0, 0, c.width, c.height)
    const img = imgRef.current
    if (!img) return
    const { sx, sy, sw, sh } = frameRect(spec, frame)
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, sw * scale, sh * scale)
  }

  function drawError() {
    const c = canvasRef.current; if (!c) return
    const ctx = c.getContext('2d'); if (!ctx) return
    c.width = 200; c.height = 80
    ctx.fillStyle = '#1a1a1a'; ctx.fillRect(0, 0, 200, 80)
    ctx.fillStyle = '#f87171'; ctx.font = '12px monospace'
    ctx.fillText('image load failed', 10, 30)
    ctx.fillText(spec.path, 10, 50)
  }

  return <canvas ref={canvasRef} className="block bg-[#1a1a1a]" />
}
