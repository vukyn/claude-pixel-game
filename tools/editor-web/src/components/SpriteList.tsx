import { useSpriteStore } from '../state/spriteStore'

export function SpriteList() {
  const anims = useSpriteStore(s => s.anims)
  const selectedId = useSpriteStore(s => s.selectedId)
  const selectById = useSpriteStore(s => s.selectById)
  if (anims.length === 0) {
    return <div className="p-2 text-xs text-muted-foreground">no animations</div>
  }
  return (
    <ul className="text-xs">
      {anims.map(a => (
        <li key={a.id}>
          <button
            onClick={() => selectById(a.id)}
            className={
              'w-full text-left px-2 py-1 rounded ' +
              (a.id === selectedId ? 'bg-accent text-accent-foreground' : 'hover:bg-muted')
            }
          >
            {a.id}
          </button>
        </li>
      ))}
    </ul>
  )
}
