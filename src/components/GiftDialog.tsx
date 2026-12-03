import { useLayoutEffect, useRef, useState } from 'react'
import { Camera, Heart, Sparkles, Ticket, X } from 'lucide-react'
import { motion, useReducedMotion } from 'framer-motion'
import { calendar } from '../calendar.config'
import type { Extra, Photo } from '../calendar.config'
import { Celebration } from './Decorations'
import { SongPlayer } from './Music'
import type { MusicState } from './Music'

function PhotoFrame({ photo }: { photo: Photo }) {
  const [failed, setFailed] = useState(false)
  return (
    <figure className="photo-frame">
      {photo.src && !failed ? (
        <img src={photo.src} alt={photo.alt} onError={() => setFailed(true)} />
      ) : (
        <div className="photo-placeholder">
          <Camera size={25} aria-hidden="true" />
          <span>Aquí va nuestra foto</span>
        </div>
      )}
      <figcaption>{photo.caption}</figcaption>
    </figure>
  )
}

function Photos({ ids }: { ids: string[] }) {
  const photos: Record<string, Photo> = calendar.photos
  return (
    <div className="photo-grid">
      {ids.map((id) => photos[id] && <PhotoFrame key={id} photo={photos[id]} />)}
    </div>
  )
}

function Surprise({ extra, music, shower }: {
  extra: Extra
  music: MusicState
  shower: () => void
}) {
  switch (extra.type) {
    case 'photos':
      return <Photos ids={extra.ids} />
    case 'memories':
      return (
        <section className="memories">
          <h3>Nuestros recuerdos favoritos</h3>
          {calendar.memories.map((memory) => (
            <article key={memory.title}>
              <Heart size={15} aria-hidden="true" />
              <div><h4>{memory.title}</h4><p>{memory.text}</p></div>
            </article>
          ))}
        </section>
      )
    case 'coupon':
      return (
        <section className="coupon">
          <Ticket size={25} aria-hidden="true" />
          <p className="eyebrow">Vale por</p>
          <h3>{extra.title}</h3>
          <p>{extra.detail}</p>
        </section>
      )
    case 'song':
      return <SongPlayer music={music} />
    case 'final':
      return (
        <>
          <section className="love-letter" aria-label="Carta de amor">
            <Heart size={23} aria-hidden="true" />
            {calendar.final.letter.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            <p className="signature">{calendar.from}</p>
          </section>
          <Photos ids={calendar.final.photos} />
          <p className="final-message">{calendar.final.message}</p>
          <button type="button" className="primary-button final-button" onClick={shower}>
            <Heart size={17} aria-hidden="true" /> Te amo hasta el infinito
          </button>
        </>
      )
  }
}

export function GiftDialog({ day, close, music }: {
  day: number
  close: () => void
  music: MusicState
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [heartShowers, setHeartShowers] = useState(0)
  const reduceMotion = useReducedMotion()
  const gift = calendar.days[day - 1]
  const isFinal = gift.extra?.type === 'final'

  useLayoutEffect(() => {
    const element = dialog.current
    element?.showModal()
    return () => element?.close()
  }, [])

  return (
    <dialog
      ref={dialog}
      aria-labelledby="gift-title"
      className="gift-dialog"
      onCancel={(event) => { event.preventDefault(); close() }}
      onClick={(event) => { if (event.target === event.currentTarget) close() }}
    >
      <button type="button" className="circle-button dialog-close" aria-label="Cerrar sorpresa" onClick={close}>
        <X size={20} />
      </button>
      <motion.div
        className="dialog-panel"
        initial={reduceMotion ? false : { opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.28, ease: 'easeOut' }}
      >
        <div className="dialog-medallion"><Heart size={25} fill="currentColor" aria-hidden="true" /></div>
        <p className="eyebrow dialog-date"><Sparkles size={14} aria-hidden="true" /> {day} de diciembre</p>
        <h2 id="gift-title">{isFinal ? 'Feliz Navidad, mi amor' : `Día ${day}`}</h2>
        <p className="gift-phrase">{gift.phrase}</p>
        {gift.extra && <Surprise extra={gift.extra} music={music} shower={() => setHeartShowers((count) => count + 1)} />}
      </motion.div>
      {heartShowers > 0 ? (
        <Celebration key={heartShowers} kind="hearts" />
      ) : (
        <Celebration kind={isFinal ? 'final' : 'gift'} />
      )}
    </dialog>
  )
}
