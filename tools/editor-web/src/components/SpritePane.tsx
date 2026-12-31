import { useEffect } from 'react'
import { fetchAnims } from '../api/sprites'
import { useSpriteStore } from '../state/spriteStore'
import { SpriteList } from './SpriteList'
import { SpriteCanvasPanel } from './SpriteCanvasPanel'

interface Props {
  kind: string | null
  selectedAnim: string | null
}

export function SpritePane({ kind, selectedAnim }: Props) {
  const setAnims = useSpriteStore(s => s.setAnims)
  const selectById = useSpriteStore(s => s.selectById)

  useEffect(() => {
    if (!kind) { setAnims([]); return }
    let cancelled = false
    fetchAnims(kind).then(rows => {
      if (!cancelled) setAnims(rows)
    }).catch(() => {
      if (!cancelled) setAnims([])
    })
    return () => { cancelled = true }
  }, [kind, setAnims])

  useEffect(() => {
    if (selectedAnim) selectById(selectedAnim)
  }, [selectedAnim, selectById])

  if (!kind) {
    return <div className="p-3 text-xs text-muted-foreground">no kind selected</div>
  }
  return (
    <div className="flex h-full">
      <div className="w-[110px] border-r border-border overflow-y-auto">
        <SpriteList />
      </div>
      <div className="flex-1 flex flex-col min-w-0">
        <SpriteCanvasPanel />
      </div>
    </div>
  )
}
