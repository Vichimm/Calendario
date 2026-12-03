import type { CSSProperties } from 'react'
import { Heart, Sparkle } from 'lucide-react'

export function Atmosphere() {
  return (
    <div className="atmosphere" aria-hidden="true">
      {[5, 11, 19, 26, 32, 39, 46, 51, 58, 63, 69, 73, 79, 86, 92, 97].map((left, index) => (
        <i
          className="snowflake"
          key={left}
          style={{
            '--left': left + '%',
            '--delay': -(index * 2.75) + 's',
            '--duration': 15 + (index % 5) * 3 + 's',
            '--size': 2 + (index % 4) + 'px',
          } as CSSProperties}
        />
      ))}
      <Heart className="ambient-heart ambient-one" />
      <Heart className="ambient-heart ambient-two" />
      <Sparkle className="ambient-star ambient-three" />
      <Sparkle className="ambient-star ambient-four" />
      <Heart className="ambient-heart ambient-five" />
    </div>
  )
}

const particleColors = ['#dc6385', '#f6adba', '#eec17a', '#fff0c4', '#a52951']

export function Celebration({ kind }: { kind: 'gift' | 'hearts' | 'final' }) {
  const count = kind === 'hearts' ? 50 : kind === 'final' ? 36 : 24
  return (
    <div className={`celebration celebration--${kind}`} aria-hidden="true">
      {Array.from({ length: count }, (_, index) => {
        const angle = index * 2.39996
        const distance = 18 + (index * 11) % 65
        const heart = kind === 'hearts' || index % 5 === 0
        return (
          <span
            className={heart ? 'particle particle-heart' : 'particle'}
            key={index}
            style={{
              '--left': kind === 'hearts' ? (index * 29 % 97) + '%' : 18 + (index % 3) * 32 + '%',
              '--top': kind === 'final' ? 20 + (index % 3) * 19 + '%' : '25%',
              '--x': Math.cos(angle) * distance + 'vw',
              '--y': Math.sin(angle) * distance + 'vh',
              '--turn': (index * 77 % 430 - 215) + 'deg',
              '--tone': particleColors[index % particleColors.length],
              '--delay': kind === 'hearts' ? (index % 12) * 0.12 + 's' : (index % 3) * 0.24 + 's',
              '--size': (heart ? 14 + index % 20 : 4 + index % 6) + 'px',
              '--duration': kind === 'hearts' ? 2.3 + (index % 4) * 0.3 + 's' : '1.65s',
            } as CSSProperties}
          >
            {heart && '♥'}
          </span>
        )
      })}
    </div>
  )
}
