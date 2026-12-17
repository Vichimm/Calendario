import { useRef, useState } from 'react'
import { Camera, ChevronLeft, ChevronRight, Images, ZoomIn } from 'lucide-react'
import { calendar } from '../calendar.config'
import type { Photo } from '../calendar.config'
import { Dialog } from './Dialog'

const catalogue: Record<string, Photo> = calendar.photos

function PhotoImage({ photo, full = false }: { photo: Photo; full?: boolean }) {
  const [source, setSource] = useState(full ? photo.src : photo.thumbnail || photo.src)
  if (!source) {
    return (
      <span className="photo-placeholder">
        <Camera size={25} aria-hidden="true" /> Aquí va nuestra foto
      </span>
    )
  }
  return (
    <img
      src={source} alt={photo.alt} decoding="async" loading={full ? 'eager' : 'lazy'}
      onError={() => setSource(source === photo.src ? '' : photo.src)}
    />
  )
}

function Viewer({ photos, initial, close }: { photos: Photo[]; initial: number; close: () => void }) {
  const [index, setIndex] = useState(initial)
  const touchStart = useRef<number | null>(null)
  const photo = photos[index]
  const multiple = photos.length > 1

  function move(step: number) {
    setIndex((current) => (current + step + photos.length) % photos.length)
  }

  return (
    <Dialog
      titleId="viewer-title" closeLabel="Cerrar foto" className="viewer" onClose={close}
      onKeyDown={(event) => {
        if (event.key === 'ArrowLeft') move(-1)
        if (event.key === 'ArrowRight') move(1)
      }}
    >
      <div
        className="viewer-content"
        onTouchStart={(event) => {
          touchStart.current = event.touches.length === 1 ? event.touches[0].clientX : null
        }}
        onTouchEnd={(event) => {
          if (touchStart.current === null) return
          const distance = event.changedTouches[0].clientX - touchStart.current
          if (Math.abs(distance) > 55) move(distance < 0 ? 1 : -1)
          touchStart.current = null
        }}
      >
        <PhotoImage key={photo.src} photo={photo} full />
        <div className="viewer-controls">
          {multiple && (
            <button className="circle-button" onClick={() => move(-1)} aria-label="Foto anterior">
              <ChevronLeft size={20} />
            </button>
          )}
          <div aria-live="polite">
            <h2 id="viewer-title">{photo.caption}</h2>
            {multiple && <p>{index + 1} de {photos.length}</p>}
          </div>
          {multiple && (
            <button className="circle-button" onClick={() => move(1)} aria-label="Foto siguiente">
              <ChevronRight size={20} />
            </button>
          )}
        </div>
      </div>
    </Dialog>
  )
}

export function Photos({ ids }: { ids: string[] }) {
  const [current, setCurrent] = useState<number | null>(null)
  const photos = ids.map((id) => catalogue[id]).filter(Boolean)
  return (
    <>
      <div className="photo-grid">
        {photos.map((photo, index) => (
          <button
            className="photo-frame" key={photo.src || photo.caption}
            aria-label={`Ampliar foto, ${photo.caption}`}
            aria-haspopup="dialog" onClick={() => setCurrent(index)}
          >
            <PhotoImage photo={photo} />
            <span className="photo-caption">{photo.caption}</span>
            <ZoomIn size={17} className="zoom-icon" aria-hidden="true" />
          </button>
        ))}
      </div>
      {current !== null && photos[current] && (
        <Viewer photos={photos} initial={current} close={() => setCurrent(null)} />
      )}
    </>
  )
}

export function Memories({ opened, close, goToCalendar }: {
  opened: number[]
  close: () => void
  goToCalendar: () => void
}) {
  const ids = new Set<string>()
  for (const day of opened) {
    const extra = calendar.days[day - 1].extra
    if (extra?.type === 'photos') extra.ids.forEach((id) => ids.add(id))
    if (extra?.type === 'final') calendar.final.photos.forEach((id) => ids.add(id))
  }
  return (
    <Dialog titleId="album-title" className="album" onClose={close}>
      <div className="dialog-panel">
        <Images size={27} aria-hidden="true" className="mx-auto" />
        <h2 id="album-title">Nuestros recuerdos</h2>
        {ids.size > 0 ? (
          <Photos ids={Array.from(ids)} />
        ) : (
          <>
            <p>Las fotos de los regalos que abras aparecerán aquí.</p>
            <button className="primary-button" onClick={() => {
              close()
              requestAnimationFrame(goToCalendar)
            }}>Ver el calendario</button>
          </>
        )}
      </div>
    </Dialog>
  )
}
