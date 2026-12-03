import { useEffect, useState } from 'react'
import { CalendarDays, Heart, Sparkles } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { calendar } from './calendar.config'
import { chileMidnight, readProgress } from './calendar-time'
import { AdventCalendar, Countdown } from './components/AdventCalendar'
import { Atmosphere } from './components/Decorations'
import { GiftDialog } from './components/GiftDialog'
import { SoundButton, useMusic } from './components/Music'

const deadlines = calendar.days.map((_, index) => chileMidnight(calendar.year, index + 1))
const isPreview = import.meta.env.DEV && new URLSearchParams(location.search).get('modo') === 'prueba'
const progressKey = `adviento:${calendar.year}:${isPreview ? 'prueba' : 'regalos'}`

function App() {
  const [clock, setClock] = useState(Date.now)
  const [previewDay, setPreviewDay] = useState(calendar.days.length)
  const [opened, setOpened] = useState(() => readProgress(progressKey, calendar.days.length))
  const [selectedDay, setSelectedDay] = useState<number | null>(null)
  const [lockedClick, setLockedClick] = useState(0)
  const [showToast, setShowToast] = useState(false)
  const reduceMotion = useReducedMotion()
  const music = useMusic()
  const now = isPreview ? (deadlines[previewDay - 1] ?? deadlines[0] - 86_400_000) + 43_200_000 : clock
  const nextIndex = deadlines.findIndex((deadline) => deadline > now)
  const available = nextIndex < 0 ? deadlines.length : nextIndex

  useEffect(() => {
    const update = () => setClock(Date.now())
    const heartbeat = window.setInterval(update, 1000)
    document.addEventListener('visibilitychange', update)
    return () => {
      window.clearInterval(heartbeat)
      document.removeEventListener('visibilitychange', update)
    }
  }, [])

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
    const timer = window.setTimeout(() => setShowToast(false), 4200)
    return () => window.clearTimeout(timer)
  }, [lockedClick])

  function openGift(day: number) {
    if ((isPreview ? now : Date.now()) < deadlines[day - 1]) {
      setShowToast(true)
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
    setShowToast(false)
    setSelectedDay(day)
  }

  function start() {
    const heading = document.getElementById('calendar-title')
    heading?.focus({ preventScroll: true })
    heading?.scrollIntoView({ behavior: reduceMotion ? 'instant' : 'smooth', block: 'start' })
  }

  return (
    <>
      <Atmosphere />
      <header className="site-header">
        <div className="set-width header-row flex items-center justify-between">
          <a href="#" className="brand">
            <span className="brand-mark"><Heart size={20} fill="currentColor" aria-hidden="true" /></span>
            <span>Nuestro Adviento <em>de Amor</em></span>
          </a>
          <div className="header-actions flex items-center">
            <span className="header-date"><CalendarDays size={16} aria-hidden="true" /> Diciembre {calendar.year}</span>
            <SoundButton music={music} />
          </div>
        </div>
      </header>
      <main className="relative">
        {isPreview && (
          <div className="preview-bar set-width">
            <label htmlFor="preview-day">Modo de prueba · fecha simulada en Chile</label>
            <select id="preview-day" value={previewDay} onChange={(event) => {
              setPreviewDay(Number(event.target.value))
              setShowToast(false)
            }}>
              <option value={0}>Antes del 1 de diciembre</option>
              {calendar.days.map((_, index) => <option key={index} value={index + 1}>{index + 1} de diciembre</option>)}
            </select>
          </div>
        )}
        <section className="hero set-width" aria-labelledby="welcome-title">
          <div className="hero-visual" aria-hidden="true" />
          <div className="hero-accents" aria-hidden="true">
            <i /><i /><i /><i /><i /><i /><i />
          </div>
          <div className="hero-copy">
            <p className="eyebrow hero-kicker"><Sparkles size={15} aria-hidden="true" /> Para ti, {calendar.to}</p>
            <h1 id="welcome-title">Nuestro<br /><em>Adviento de amor</em></h1>
            <p className="hero-message">{calendar.welcome}</p>
            <motion.button
              type="button"
              className="primary-button"
              whileHover={reduceMotion ? undefined : { y: -2 }}
              whileTap={reduceMotion ? undefined : { scale: 0.97 }}
              onClick={start}
            >
              <Heart size={17} fill="currentColor" aria-hidden="true" />
              Comenzar nuestra Navidad
            </motion.button>
          </div>
        </section>

        <Countdown now={now} nextTime={deadlines[nextIndex]} nextDay={nextIndex + 1} />
        <AdventCalendar available={available} opened={opened} select={openGift} />
      </main>
      <footer className="site-footer set-width">
        <Heart size={15} fill="currentColor" aria-hidden="true" />
        <span>{calendar.from}</span>
      </footer>
      <audio
        ref={music.audio}
        src={calendar.song.src}
        preload="none"
        loop
        onPlay={() => music.setPlaying(true)}
        onPause={() => music.setPlaying(false)}
        onError={() => { music.setPlaying(false); music.setError(true) }}
      />
      <div className="toast-area" role="status" aria-live="polite">
        <AnimatePresence>
          {showToast && (
            <motion.div
              className="toast"
              initial={reduceMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
            >
              <Heart size={19} fill="currentColor" aria-hidden="true" />
              <span>{calendar.locked}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      {music.error && !selectedDay && (
        <div className="toast-area" role="status"><p className="toast">La canción no está disponible.</p></div>
      )}
      {selectedDay && <GiftDialog key={selectedDay} day={selectedDay} close={() => setSelectedDay(null)} music={music} />}
    </>
  )
}

export default App
