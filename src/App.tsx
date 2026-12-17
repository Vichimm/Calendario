import { useEffect, useState } from 'react'
import { Gift, Heart, Images, Snowflake } from 'lucide-react'
import { AnimatePresence, motion, MotionConfig, useReducedMotion } from 'framer-motion'
import { calendar } from './calendar.config'
import { chileMidnight, dateInChile, readProgress } from './calendar-time'
import { AdventCalendar } from './components/AdventCalendar'
import { Atmosphere } from './components/Decorations'
import { GiftDialog } from './components/GiftDialog'
import { SoundButton, useMusic } from './components/Music'
import { Memories } from './components/Photos'
import { Together } from './components/Together'

const deadlines = calendar.days.map((_, index) => chileMidnight(calendar.year, index + 1))
const isPreview = import.meta.env.DEV && new URLSearchParams(location.search).get('modo') === 'prueba'
const progressKey = `adviento:${calendar.year}:${isPreview ? 'prueba' : 'regalos'}`

function useChileDate() {
  const [today, setToday] = useState(() => dateInChile(Date.now()))
  useEffect(() => {
    // The timer in Countdown ticks independently of the calendar and the gallery.
    const update = () => setToday(dateInChile(Date.now()))
    const heartbeat = window.setInterval(update, 1000)
    document.addEventListener('visibilitychange', update)
    window.addEventListener('pageshow', update)
    return () => {
      window.clearInterval(heartbeat)
      document.removeEventListener('visibilitychange', update)
      window.removeEventListener('pageshow', update)
    }
  }, [])
  return today
}

export default function App() {
  const chileDate = useChileDate()
  const [previewDay, setPreviewDay] = useState(calendar.days.length)
  const [opened, setOpened] = useState(() => readProgress(progressKey, calendar.days.length))
  const [selectedDay, setSelectedDay] = useState<number | null>(null)
  const [albumOpen, setAlbumOpen] = useState(false)
  const [lockedClick, setLockedClick] = useState(0)
  const reduceMotion = useReducedMotion()
  const music = useMusic()
  const simulatedTime = isPreview ? deadlines[0] + (previewDay - .5) * 86_400_000 : undefined
  const now = simulatedTime ?? Date.now()
  const nextIndex = deadlines.findIndex((deadline) => deadline > now)
  const available = nextIndex < 0 ? deadlines.length : nextIndex
  const today = available > 0 && dateInChile(now) === dateInChile(deadlines[available - 1]) ? available : null
  const visibleDays = opened.filter((day) => day <= available)

  useEffect(() => {
    function syncProgress(event: StorageEvent) {
      if (event.key === progressKey || event.key === null) {
        setOpened(readProgress(progressKey, calendar.days.length))
      }
    }
    window.addEventListener('storage', syncProgress)
    return () => window.removeEventListener('storage', syncProgress)
  }, [])

  useEffect(() => {
    if (!lockedClick) return
    const timer = window.setTimeout(() => setLockedClick(0), 4200)
    return () => window.clearTimeout(timer)
  }, [lockedClick])

  function openGift(day: number) {
    if ((simulatedTime ?? Date.now()) < deadlines[day - 1]) {
      setLockedClick((clicks) => clicks + 1)
      return
    }
    const progress = [...new Set([...opened, ...readProgress(progressKey, calendar.days.length), day])]
    setOpened(progress)
    try {
      localStorage.setItem(progressKey, JSON.stringify(progress))
    } catch {
      // The current page can still track progress when storage is disabled.
    }
    setLockedClick(0)
    setSelectedDay(day)
  }

  function start() {
    const heading = document.getElementById('calendar-title')
    heading?.focus({ preventScroll: true })
    heading?.scrollIntoView({ behavior: reduceMotion ? 'instant' : 'smooth', block: 'start' })
  }

  return (
    <MotionConfig reducedMotion="user">
      <header className="site-header">
        <div className="set-width header-row">
          <a href="#welcome-title" className="brand" aria-label="Nuestro Adviento de Amor, inicio">
            <span className="brand-mark"><Heart size={28} strokeWidth={1.3} aria-hidden="true" /></span>
            <span>Nuestro Adviento</span>
          </a>
          <nav className="header-actions" aria-label="Para nosotros">
            <button
              type="button" className="nav-action" aria-label="Recuerdos" aria-haspopup="dialog"
              onClick={() => setAlbumOpen(true)}
            >
              <Images size={19} aria-hidden="true" /><span>Recuerdos</span>
            </button>
            <Together today={chileDate} />
            <SoundButton music={music} />
          </nav>
        </div>
      </header>
      <main>
        <section className="hero" aria-labelledby="welcome-title">
          <picture className="hero-visual">
            <source type="image/webp" media="(max-width: 680px)" srcSet="/media/regalo-movil.webp" />
            <source type="image/webp" srcSet="/media/regalo.webp" />
            <img fetchPriority="high" src="/media/regalo.jpg" alt="" width="1280" height="960" />
          </picture>
          <Atmosphere />
          <div className="hero-inner set-width">
            <div className="hero-copy">
              <p className="eyebrow hero-kicker"><Snowflake size={17} aria-hidden="true" /> Para ti, {calendar.to}</p>
              <h1 id="welcome-title">Nuestro Adviento <span>de amor</span></h1>
              <p className="hero-message">{calendar.welcome}</p>
              <motion.button
                type="button" className="primary-button"
                whileHover={{ y: -2 }} whileTap={{ scale: .975 }} onClick={start}
              >
                <Gift size={19} strokeWidth={1.8} aria-hidden="true" />
                Comenzar nuestra Navidad
              </motion.button>
            </div>
          </div>
        </section>
        {isPreview && (
          <div className="preview-bar set-width">
            <label htmlFor="preview-day">Modo de prueba · Fecha en Chile</label>
            <select id="preview-day" value={previewDay} onChange={(event) => {
              setPreviewDay(Number(event.target.value))
              setLockedClick(0)
            }}>
              <option value={0}>Antes del 1 de diciembre</option>
              {calendar.days.map((_, index) => <option key={index} value={index + 1}>{index + 1} de diciembre</option>)}
            </select>
          </div>
        )}
        <AdventCalendar
          available={available} opened={visibleDays} select={openGift} today={today}
          nextTime={deadlines[nextIndex]} simulatedTime={simulatedTime}
        />
      </main>
      <footer className="site-footer set-width">
        <Heart size={16} fill="currentColor" aria-hidden="true" />
        <span>{calendar.from}</span>
        <small>Diciembre {calendar.year}</small>
      </footer>
      <audio ref={music.audio} crossOrigin="anonymous" src={calendar.song.src} preload="metadata" loop={music.looping} />
      <div className="toast-area" role="status" aria-live="polite">
        <AnimatePresence>
          {lockedClick > 0 && (
            <motion.div
              className="toast"
              initial={reduceMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            >
              <Heart size={19} fill="currentColor" aria-hidden="true" />
              <span>{calendar.locked}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      {selectedDay && selectedDay <= available && (
        <GiftDialog key={selectedDay} day={selectedDay} close={() => setSelectedDay(null)} music={music} />
      )}
      {albumOpen && <Memories opened={visibleDays} close={() => setAlbumOpen(false)} goToCalendar={start} />}
    </MotionConfig>
  )
}
