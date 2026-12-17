import { memo, useEffect, useState } from 'react'
import { Check, Clock3, Heart, LockKeyhole, Snowflake } from 'lucide-react'
import { motion } from 'framer-motion'
import { calendar } from '../calendar.config'
import { countdownParts } from '../calendar-time'

export function Countdown({ nextTime, simulatedTime }: { nextTime?: number; simulatedTime?: number }) {
  const [clock, setClock] = useState(Date.now)
  useEffect(() => {
    if (!nextTime || simulatedTime !== undefined) return
    const update = () => setClock(Date.now())
    update()
    const timer = window.setInterval(update, 1000)
    document.addEventListener('visibilitychange', update)
    return () => {
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', update)
    }
  }, [nextTime, simulatedTime])

  if (!nextTime) return <p className="complete-note">Los 24 regalos ya están disponibles</p>
  const parts = countdownParts(nextTime - (simulatedTime ?? clock))
  return (
    <div className="countdown">
      <span className="countdown-label"><Clock3 size={17} aria-hidden="true" /> Próxima sorpresa en</span>
      <div className="countdown-clock" role="timer" aria-label="Tiempo para el próximo regalo">
        {parts.filter(({ value, label }) => label !== 'Días' || value > 0).map(({ value, label }) => (
          <span className="time-unit" key={label}>
            <strong>{String(value).padStart(2, '0')}</strong>
            <span>{label}</span>
          </span>
        ))}
      </div>
    </div>
  )
}

export function Ribbon() {
  return (
    <span className="ribbon" aria-hidden="true">
      <span className="bow"><i /><i /><b /></span>
    </span>
  )
}

const papers = ['wine', 'cream', 'pine', 'blush', 'wine', 'cream', 'blush', 'pine', 'wine', 'cream', 'pine', 'blush']
export function paperFor(day: number) {
  return day === 24 ? 'midnight' : papers[(day - 1) % papers.length]
}

export const AdventCalendar = memo(function AdventCalendar({ available, opened, select, today, nextTime, simulatedTime }: {
  available: number
  opened: number[]
  select: (day: number) => void
  today: number | null
  nextTime?: number
  simulatedTime?: number
}) {
  return (
    <section className="calendar set-width" aria-labelledby="calendar-title">
      <div className="calendar-heading">
        <div className="calendar-intro">
          <h2 id="calendar-title" tabIndex={-1}>Nuestro calendario</h2>
          <div className="progress">
            <Heart size={15} fill="currentColor" aria-hidden="true" />
            <span>{opened.length} de {calendar.days.length} regalos abiertos</span>
            <progress value={opened.length} max={calendar.days.length} aria-label="Regalos abiertos" />
          </div>
        </div>
        <Countdown nextTime={nextTime} simulatedTime={simulatedTime} />
      </div>
      <ol className="gift-grid grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6">
        {calendar.days.map((_, index) => {
          const day = index + 1
          const openedDay = opened.includes(day)
          const locked = day > available
          const status = locked ? 'Bloqueado' : openedDay ? 'Abierto' : 'Disponible'
          const StatusIcon = locked ? LockKeyhole : openedDay ? Check : Heart
          return (
            <li key={day}>
              <motion.button
                type="button"
                className={`gift-tile paper-${paperFor(day)}`}
                data-open={openedDay}
                data-locked={locked}
                onClick={() => select(day)}
                whileTap={{ scale: 0.97 }}
                aria-haspopup={locked ? undefined : 'dialog'}
                aria-label={`Día ${day}, ${status.toLowerCase()}`}
                aria-current={today === day ? 'date' : undefined}
              >
                <Snowflake className="gift-foil" aria-hidden="true" />
                <Ribbon />
                <span className="tile-corner" aria-hidden="true"><StatusIcon size={15} /></span>
                <span className="gift-number">{String(day).padStart(2, '0')}</span>
                <span className="gift-status">{today === day && !openedDay ? 'Hoy' : status}</span>
              </motion.button>
            </li>
          )
        })}
      </ol>
    </section>
  )
})
