import { Check, Gift, Heart, LockKeyhole, Sparkle, Sparkles } from 'lucide-react'
import { motion, useReducedMotion } from 'framer-motion'
import { calendar } from '../calendar.config'
import { countdownParts } from '../calendar-time'

export function Countdown({ now, nextTime, nextDay }: {
  now: number
  nextTime?: number
  nextDay: number
}) {
  return (
    <section className="countdown set-width" aria-labelledby="countdown-title">
      <div className="countdown-copy">
        <div className="countdown-icon"><Gift size={27} strokeWidth={1.6} aria-hidden="true" /></div>
        <div>
          <h2 id="countdown-title">{nextTime ? 'Próxima sorpresa' : 'Los 24 regalos ya están disponibles'}</h2>
          <p>{nextTime ? `El regalo del ${nextDay} de diciembre se abre en` : 'Puedes volver a abrir tu regalo favorito cuando quieras.'}</p>
        </div>
      </div>
      {nextTime && (
        <div className="countdown-clock" role="timer">
          {countdownParts(nextTime - now).map(({ value, label }) => (
            <div className="time-unit" key={label}>
              <strong>{String(value).padStart(2, '0')}</strong>
              <span>{label}</span>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}

export function AdventCalendar({ available, opened, select }: {
  available: number
  opened: number[]
  select: (day: number) => void
}) {
  const reduceMotion = useReducedMotion()
  const progress = new Set(opened.filter((day) => day <= available))
  return (
    <section className="calendar set-width" aria-labelledby="calendar-title">
      <div className="calendar-heading">
        <div className="calendar-kicker eyebrow"><span /> <Heart size={13} fill="currentColor" aria-hidden="true" /> 1–24 de diciembre</div>
        <div className="calendar-heading-line">
          <div>
            <h2 id="calendar-title" tabIndex={-1}>Nuestro calendario</h2>
            <p>Abre un regalito cada día hasta Nochebuena.</p>
          </div>
          <div className="progress">
            <div className="progress-label"><Heart size={15} fill="currentColor" aria-hidden="true" /> <strong>{progress.size} de {calendar.days.length}</strong> abiertos</div>
            <progress value={progress.size} max={calendar.days.length} aria-label="Regalos abiertos" />
          </div>
        </div>
      </div>
      <ol className="gift-grid grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6">
        {calendar.days.map((_, index) => {
          const day = index + 1
          const openedDay = progress.has(day)
          const locked = day > available
          const latest = day === available && !openedDay
          const status = locked ? 'Bloqueado' : openedDay ? 'Abierto' : 'Disponible'
          return (
            <li key={day}>
              <motion.button
                className={`gift-tile gift-tile--${day === 24 ? 'final' : (index * 3 + Math.floor(index / 6)) % 4} ${latest ? 'gift-tile--latest' : ''} ${locked ? 'gift-tile--locked' : ''}`}
                type="button"
                onClick={() => select(day)}
                whileHover={reduceMotion ? undefined : { y: -4 }}
                whileTap={reduceMotion ? undefined : { scale: 0.96 }}
                aria-label={`Día ${day}, ${status.toLowerCase()}`}
              >
                <span className="gift-ribbons" aria-hidden="true" />
                <Sparkle className="tile-sparkle" size={12} strokeWidth={1.5} aria-hidden="true" />
                <span className="tile-corner" aria-hidden="true">
                  {locked ? <LockKeyhole size={14} /> : openedDay ? <Check size={15} /> : <Sparkles size={14} />}
                </span>
                <span className="gift-number">{String(day).padStart(2, '0')}</span>
                <span className="gift-status">{status}</span>
              </motion.button>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
