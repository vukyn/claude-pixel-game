import { useSpriteStore } from '../state/spriteStore'
import { SpriteCanvas } from './SpriteCanvas'
import { Button } from '@/components/ui/button'
import { Empty, EmptyHeader, EmptyTitle } from '@/components/ui/empty'

export function SpriteCanvasPanel() {
  const anims = useSpriteStore(s => s.anims)
  const selectedId = useSpriteStore(s => s.selectedId)
  const frame = useSpriteStore(s => s.frame)
  const playing = useSpriteStore(s => s.playing)
  const togglePlay = useSpriteStore(s => s.togglePlay)
  const scrub = useSpriteStore(s => s.scrub)
  const advanceFrame = useSpriteStore(s => s.advanceFrame)

  const spec = anims.find(a => a.id === selectedId)
  if (!spec) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyTitle>Select an animation</EmptyTitle>
        </EmptyHeader>
      </Empty>
    )
  }
  const fps = Math.round(spec.frame_count * 1000 / spec.duration_ms)
  return (
    <div className="flex flex-col gap-2 p-2 flex-1 min-h-0">
      <div className="flex-1 flex items-center justify-center min-h-0 overflow-hidden">
        <SpriteCanvas
          spec={spec}
          frame={frame}
          playing={playing}
          onAdvance={advanceFrame}
        />
      </div>
      <div className="flex items-center gap-2 text-xs">
        <Button size="sm" variant="outline" onClick={togglePlay}>{playing ? '⏸' : '▶'}</Button>
        <input
          type="range"
          min={0}
          max={spec.frame_count - 1}
          value={frame}
          onChange={e => scrub(Number(e.target.value))}
          className="flex-1"
        />
        <span className="text-muted-foreground tabular-nums">
          {frame + 1}/{spec.frame_count} · {fps}fps
        </span>
      </div>
    </div>
  )
}
