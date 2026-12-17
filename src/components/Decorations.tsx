import type { CSSProperties } from 'react'
import { useReducedMotion } from 'framer-motion'

export function Atmosphere() {
  return (
    <div className="atmosphere" aria-hidden="true">
      {Array.from({ length: 34 }, (_, index) => (
        <i
          className="snowflake"
          key={index}
          style={{
            '--left': 1 + (index * 37 % 99) + '%',
            '--delay': -(index * 3.73) + 's',
            '--duration': 11 + (index % 6) * 2 + 's',
            '--size': 1.5 + (index % 4) * .85 + 'px',
          } as CSSProperties}
        />
      ))}
      <div className="hero-lights">
        <i /><i /><i /><i /><i /><i /><i />
      </div>
    </div>
  )
}

const particleColors = ['#df6481', '#eba4b0', '#efba70', '#fff0c4', '#bd3056']

export function Celebration({ kind }: { kind: 'gift' | 'hearts' | 'final' }) {
  const reduce = useReducedMotion()
  if (reduce) return kind === 'hearts' ? <p className="still-hearts" aria-hidden="true">♥ ♥ ♥</p> : null
  const count = kind === 'hearts' ? 50 : kind === 'final' ? 66 : 22
  return (
    <div className={`celebration celebration--${kind}`} aria-hidden="true">
      {Array.from({ length: count }, (_, index) => {
        const group = index % 3
        const firework = kind === 'final'
        const angle = firework ? Math.floor(index / 3) * Math.PI / 11 : index * 2.39996
        const distance = firework ? 90 + index % 2 * 54 : 80 + index * 23 % 200
        const heart = kind === 'hearts' || (!firework && index % 4 === 0)
        const delay = kind === 'hearts' ? index % 12 * .09 : (firework ? 1.05 : .52) + group * .26
        return (
          <span
            className={heart ? 'particle particle-heart' : 'particle'}
            key={index}
            style={{
              '--left': kind === 'hearts' ? (index * 29 % 97) + '%' : 18 + group * 32 + '%',
              '--top': firework ? [25, 12, 31][group] + '%' : '36%',
              '--x': Math.cos(angle) * distance + 'px',
              '--y': Math.sin(angle) * distance + 'px',
              '--turn': (index * 77 % 430 - 215) + 'deg',
              '--tone': firework ? ['#ffd69c', '#ffb5ce', '#ffebbc'][group] : particleColors[index % 5],
              '--delay': delay + 's',
              '--size': (heart ? 14 + index % 20 : 3 + index % 4) + 'px',
            } as CSSProperties}
          >
            {heart && '♥'}
          </span>
        )
      })}
    </div>
  )
}
