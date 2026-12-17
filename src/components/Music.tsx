import { useEffect, useId, useRef, useState } from 'react'
import { ChevronDown, Music2, Pause, Play, Repeat, Volume2, VolumeX } from 'lucide-react'
import { calendar } from '../calendar.config'
import './music.css'

export function useMusic() {
  const audio = useRef<HTMLAudioElement>(null)
  const [playing, setPlaying] = useState(false)
  const [looping, setLooping] = useState(true)
  const [error, setError] = useState(false)
  const [canAdjustVolume, setCanAdjustVolume] = useState(false)

  useEffect(() => {
    const track = audio.current
    if (!track) return
    // Some iPhones only allow changing the volume with the device buttons.
    try {
      track.volume = 0.55
      setCanAdjustVolume(track.volume < 1)
    } catch {
      setCanAdjustVolume(false)
    }

    function onPlay() {
      setPlaying(true)
      setError(false)
    }
    function onPause() {
      setPlaying(false)
    }
    function onError() {
      setPlaying(false)
      setError(true)
    }
    track.addEventListener('play', onPlay)
    track.addEventListener('pause', onPause)
    track.addEventListener('error', onError)
    return () => {
      track.removeEventListener('play', onPlay)
      track.removeEventListener('pause', onPause)
      track.removeEventListener('error', onError)
    }
  }, [])

  async function toggle() {
    const track = audio.current
    if (!track) return
    if (!track.paused) {
      track.pause()
      return
    }
    setError(false)
    try {
      if (track.error) track.load()
      await track.play()
    } catch (reason) {
      if (reason instanceof DOMException && reason.name === 'AbortError') return
      setPlaying(false)
      setError(true)
      return false
    }
    return true
  }

  return { audio, playing, looping, setLooping, error, canAdjustVolume, toggle }
}

export type MusicState = ReturnType<typeof useMusic>

function PlaybackIcon({ playing }: { playing: boolean }) {
  const Icon = playing ? Pause : Play
  return <Icon size={16} fill="currentColor" strokeWidth={1.6} aria-hidden="true" />
}

export function SoundButton({ music }: { music: MusicState }) {
  const [expanded, setExpanded] = useState(false)
  const container = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const controlsId = useId()

  useEffect(() => {
    if (!expanded) return
    function dismissOutside(event: Event) {
      if (!container.current?.contains(event.target as Node)) setExpanded(false)
    }
    function dismissOnEscape(event: KeyboardEvent) {
      if (event.key !== 'Escape') return
      setExpanded(false)
      trigger.current?.focus()
    }
    document.addEventListener('pointerdown', dismissOutside)
    document.addEventListener('focusin', dismissOutside)
    document.addEventListener('keydown', dismissOnEscape)
    return () => {
      document.removeEventListener('pointerdown', dismissOutside)
      document.removeEventListener('focusin', dismissOutside)
      document.removeEventListener('keydown', dismissOnEscape)
    }
  }, [expanded])

  return (
    <div className="music-control" ref={container}>
      <div className="music-pill">
        <button
          type="button"
          className="music-toggle"
          aria-label={music.playing ? 'Pausar música' : 'Activar música'}
          onClick={async () => {
            const started = await music.toggle()
            if (started === false) setExpanded(true)
          }}
        >
          <span className="music-indicator" aria-hidden="true">
            {music.playing ? <span className="music-wave"><i /><i /><i /><i /></span> : <Music2 size={16} />}
          </span>
          <span className="music-name">Música</span>
          <PlaybackIcon playing={music.playing} />
        </button>
        <button
          ref={trigger}
          type="button"
          className="music-expand"
          aria-label="Controles de música"
          aria-expanded={expanded}
          aria-controls={controlsId}
          onClick={() => setExpanded(!expanded)}
        >
          <ChevronDown size={16} aria-hidden="true" />
        </button>
      </div>
      <div className="music-panel" id={controlsId} hidden={!expanded}>
        {expanded && <SongPlayer music={music} />}
      </div>
    </div>
  )
}

function displayTime(seconds: number) {
  return Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2, '0')
}

export function SongPlayer({ music }: { music: MusicState }) {
  const [duration, setDuration] = useState(0)
  const [elapsed, setElapsed] = useState(0)
  const [volume, setVolume] = useState(1)
  const [muted, setMuted] = useState(false)

  // Only mounted controls need to follow the track's timeline.
  useEffect(() => {
    const track = music.audio.current
    if (!track) return
    const syncTime = () => setElapsed(track.currentTime)
    const syncDuration = () => setDuration(Number.isFinite(track.duration) ? track.duration : 0)
    const syncVolume = () => {
      setVolume(track.volume)
      setMuted(track.muted || track.volume === 0)
    }
    syncTime()
    syncDuration()
    syncVolume()
    track.addEventListener('timeupdate', syncTime)
    track.addEventListener('durationchange', syncDuration)
    track.addEventListener('volumechange', syncVolume)
    return () => {
      track.removeEventListener('timeupdate', syncTime)
      track.removeEventListener('durationchange', syncDuration)
      track.removeEventListener('volumechange', syncVolume)
    }
  }, [music.audio])

  function toggleMute() {
    const track = music.audio.current
    if (!track) return
    if (!track.volume && music.canAdjustVolume) track.volume = 0.55
    track.muted = !muted
  }

  return (
    <div className="song-player" role="group" aria-label="Reproductor de música">
      <div className="song-info">
        <div className="song-record" aria-hidden="true"><Music2 size={18} /></div>
        <div className="song-heading">
          <p>Nuestra canción</p>
          <strong>{calendar.song.title}</strong>
        </div>
        <button
          type="button"
          className="song-play"
          aria-label={music.playing ? 'Pausar canción' : 'Reproducir canción'}
          onClick={() => void music.toggle()}
        >
          <PlaybackIcon playing={music.playing} />
        </button>
      </div>
      {music.error ? (
        <p className="song-error" role="status">La canción no está disponible. Vuelve a intentarlo.</p>
      ) : (
        <>
          <div className="song-position">
            <span>{displayTime(elapsed)}</span>
            <input
              aria-label="Posición de la canción"
              aria-valuetext={`${displayTime(elapsed)} de ${displayTime(duration)}`}
              type="range"
              min={0}
              max={duration}
              step={0.1}
              value={elapsed}
              disabled={!duration}
              onChange={(event) => {
                if (!music.audio.current) return
                const next = event.currentTarget.valueAsNumber
                music.audio.current.currentTime = next
                setElapsed(next)
              }}
            />
            <span>{displayTime(duration)}</span>
          </div>
          <div className="song-options">
            <button type="button" aria-label={muted ? 'Activar sonido' : 'Silenciar'} onClick={toggleMute}>
              {muted ? <VolumeX size={19} /> : <Volume2 size={19} />}
            </button>
            {music.canAdjustVolume ? (
              <input
                aria-label="Volumen"
                type="range"
                min={0}
                max={100}
                value={muted ? 0 : Math.round(volume * 100)}
                onChange={(event) => {
                  const track = music.audio.current
                  if (!track) return
                  track.volume = event.currentTarget.valueAsNumber / 100
                  track.muted = false
                  setVolume(track.volume)
                  setMuted(track.volume === 0)
                }}
              />
            ) : (
              <span>Volumen del dispositivo</span>
            )}
            <button
              type="button"
              aria-label="Repetir canción"
              aria-pressed={music.looping}
              onClick={() => music.setLooping(!music.looping)}
            >
              <Repeat size={18} />
            </button>
          </div>
        </>
      )}
    </div>
  )
}
