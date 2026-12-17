import { useState } from 'react'
import { Heart, MailOpen, Snowflake, Ticket } from 'lucide-react'
import { useReducedMotion } from 'framer-motion'
import { calendar } from '../calendar.config'
import type { Extra } from '../calendar.config'
import { paperFor, Ribbon } from './AdventCalendar'
import { Celebration } from './Decorations'
import { Dialog } from './Dialog'
import { Photos } from './Photos'
import { SongPlayer } from './Music'
import type { MusicState } from './Music'
import './gifts.css'

function ChristmasLetter() {
  const [open, setOpen] = useState(false)
  return (
    <section className="letter-stage" aria-label="Carta de amor">
      <button
        type="button" className="envelope-button" aria-expanded={open}
        aria-controls="letter" onClick={() => setOpen(!open)}
      >
        <span className="envelope" aria-hidden="true">
          <span className="paper-inside" /><span className="flap" />
          <span className="seal"><Heart size={19} fill="currentColor" /></span>
        </span>
        <span className="letter-action"><MailOpen size={17} aria-hidden="true" />{open ? 'Guardar la carta' : 'Abrir mi carta'}</span>
      </button>
      <div className="love-letter" id="letter" hidden={!open}>
        {calendar.final.letter.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
        <p className="signature">{calendar.from}</p>
      </div>
    </section>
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
          <ChristmasLetter />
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
  const [heartShowers, setHeartShowers] = useState(0)
  const reduceMotion = useReducedMotion()
  const gift = calendar.days[day - 1]
  const isFinal = gift.extra?.type === 'final'
  return (
    <Dialog
      titleId="gift-title" closeLabel="Cerrar sorpresa"
      className={`gift-dialog ${isFinal ? 'christmas-eve' : ''}`} onClose={close}
    >
      {!reduceMotion && (
        <div className={`opening-gift paper-${paperFor(day)}`} aria-hidden="true">
          <div className="box-base"><span>{day}</span></div>
          <div className="box-lid"><Ribbon /></div>
        </div>
      )}
      <div className="dialog-panel">
        <div className="gift-intro">
          <div className="seal">
            {isFinal ? <Snowflake aria-hidden="true" /> : <Heart size={24} fill="currentColor" aria-hidden="true" />}
          </div>
          <p className="eyebrow dialog-date">{day} de diciembre</p>
          <h2 id="gift-title">{isFinal ? 'Feliz Navidad, mi amor' : `Día ${day}`}</h2>
          <p className="gift-phrase">{gift.phrase}</p>
        </div>
        {gift.extra && <Surprise extra={gift.extra} music={music} shower={() => setHeartShowers((count) => count + 1)} />}
      </div>
      {heartShowers > 0 ? (
        <Celebration key={heartShowers} kind="hearts" />
      ) : (
        <Celebration kind={isFinal ? 'final' : 'gift'} />
      )}
    </Dialog>
  )
}
