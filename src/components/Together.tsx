import { useEffect, useState } from 'react'
import { CalendarHeart, Heart, Pencil } from 'lucide-react'
import { calendar } from '../calendar.config'
import { dateInChile, daysTogether, TIME_ZONE } from '../calendar-time'
import { Dialog } from './Dialog'

const storageKey = 'adviento:fecha-juntos'
const dateLabel = new Intl.DateTimeFormat('es-CL', { dateStyle: 'long', timeZone: 'UTC' })
const localClock = new Intl.DateTimeFormat('es-CL', {
  timeZone: TIME_ZONE, hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
})

function readStart() {
  try {
    const choice = localStorage.getItem(storageKey)
    if (choice && daysTogether(choice, dateInChile(Date.now())) !== null) return choice
  } catch {
    // The configured date also works without storage.
  }
  return calendar.togetherSince
}

function SantiagoClock() {
  const [time, setTime] = useState(Date.now)
  useEffect(() => {
    const timer = window.setInterval(() => setTime(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [])
  return <span className="together-clock" role="timer">{localClock.format(time)}</span>
}

export function Together({ today }: { today: string }) {
  const [start, setStart] = useState(readStart)
  const [draft, setDraft] = useState(start)
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState(false)
  const [notice, setNotice] = useState('')
  const days = daysTogether(start, today)
  const label = days === null ? 'Tiempo juntos' : `${days} ${days === 1 ? 'día' : 'días'} juntos`

  useEffect(() => {
    function sync(event: StorageEvent) {
      if (!event.key || event.key === storageKey) setStart(readStart())
    }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [])

  function save(value: string) {
    if (daysTogether(value, today) === null) return
    try {
      if (value === calendar.togetherSince) localStorage.removeItem(storageKey)
      else localStorage.setItem(storageKey, value)
      setNotice('')
    } catch {
      setNotice('Esta fecha solo se guardará mientras la página esté abierta.')
    }
    setStart(value)
    setEditing(false)
  }

  return (
    <>
      <button
        className="nav-action"
        aria-label={`Tiempo juntos, ${label}`}
        aria-haspopup="dialog"
        onClick={() => { setOpen(true); setEditing(days === null) }}
      >
        <CalendarHeart size={19} aria-hidden="true" />
        <span>{label}</span>
      </button>
      {open && (
        <Dialog titleId="together-title" className="together" onClose={() => setOpen(false)}>
          <section className="dialog-panel">
            <div className="seal"><Heart fill="currentColor" size={24} aria-hidden="true" /></div>
            <h2 id="together-title">Tiempo juntos</h2>
            {days !== null && (
              <>
                <p className="together-number">{days} <span>{days === 1 ? 'día' : 'días'}</span></p>
                <SantiagoClock />
                <p>Desde el <time dateTime={start}>{dateLabel.format(Date.parse(start))}</time></p>
              </>
            )}
            {notice && <p role="status">{notice}</p>}
            {editing ? (
              <form onSubmit={(event) => { event.preventDefault(); save(draft) }}>
                <label htmlFor="together-since">Fecha de inicio en este dispositivo</label>
                <input
                  type="date" id="together-since" required max={today}
                  value={draft} onChange={(event) => setDraft(event.target.value)}
                />
                <div className="flex flex-wrap justify-center gap-2">
                  <button type="submit" className="primary-button">Guardar fecha</button>
                  {days !== null && <button type="button" className="text-button" onClick={() => setEditing(false)}>Cancelar</button>}
                </div>
                {start !== calendar.togetherSince && daysTogether(calendar.togetherSince, today) !== null && (
                  <button type="button" className="text-button" onClick={() => save(calendar.togetherSince)}>Restaurar fecha original</button>
                )}
              </form>
            ) : (
              <button className="text-button" onClick={() => { setDraft(start); setEditing(true) }}>
                <Pencil size={15} aria-hidden="true" /> Cambiar fecha
              </button>
            )}
          </section>
        </Dialog>
      )}
    </>
  )
}
