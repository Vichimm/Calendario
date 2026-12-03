import { useRef, useState } from 'react'
import { Music2, Pause, Play, Volume2, VolumeX } from 'lucide-react'
import { calendar } from '../calendar.config'

export function useMusic() {
  const audio = useRef<HTMLAudioElement>(null)
  const [playing, setPlaying] = useState(false)
  const [error, setError] = useState(false)

  async function toggle() {
    const track = audio.current
    if (!track) return
    if (!track.paused) {
      track.pause()
      return
    }
    setError(false)
    track.volume = 0.55
    try {
      await track.play()
    } catch (reason) {
      if (reason instanceof DOMException && reason.name === 'AbortError') return
      setError(true)
    }
  }

  return { audio, playing, error, setPlaying, setError, toggle }
}

export type MusicState = ReturnType<typeof useMusic>

export function SoundButton({ music }: { music: MusicState }) {
  return (
    <button
      type="button"
      className="sound-button"
      aria-label={music.playing ? 'Pausar música' : 'Activar música'}
      onClick={() => void music.toggle()}
    >
      {music.playing ? <Volume2 size={17} /> : <VolumeX size={17} />}
      <span>Música {music.playing ? 'activada' : 'pausada'}</span>
    </button>
  )
}

export function SongPlayer({ music }: { music: MusicState }) {
  return (
    <div className="song-player">
      <div className="song-art"><Music2 size={24} aria-hidden="true" /></div>
      <div>
        <p className="eyebrow">Nuestra canción</p>
        <p className="song-title">{calendar.song.title}</p>
        {music.error && <p className="song-error" role="status">La canción no está disponible.</p>}
      </div>
      <button
        type="button"
        className="circle-button song-play"
        aria-label={music.playing ? 'Pausar canción' : 'Reproducir canción'}
        onClick={() => void music.toggle()}
      >
        {music.playing ? <Pause size={20} /> : <Play size={19} />}
      </button>
    </div>
  )
}
