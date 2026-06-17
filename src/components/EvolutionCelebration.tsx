import { useEffect, useState } from 'react'
import { STAGE_THRESHOLDS, type EvolutionStage } from '@/utils/storage'
import { playCelebrationSound } from '@/utils/sound'

interface EvolutionCelebrationProps {
  stage: EvolutionStage
  onComplete: () => void
}

const CONFETTI_COLORS = [
  '#FF6B6B', '#FFE66D', '#4ECDC4', '#45B7D1', '#96CEB4',
  '#FFEAA7', '#DDA0DD', '#98D8C8', '#F7DC6F', '#BB8FCE',
]

interface Particle {
  id: number
  x: number
  y: number
  color: string
  delay: number
  size: number
  rotation: number
  type: 'confetti' | 'star'
}

function generateParticles(count: number): Particle[] {
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 100,
    color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
    delay: Math.random() * 1.5,
    size: Math.random() * 8 + 4,
    rotation: Math.random() * 360,
    type: Math.random() > 0.4 ? 'confetti' : 'star',
  }))
}

export function EvolutionCelebration({ stage, onComplete }: EvolutionCelebrationProps) {
  const [particles] = useState(() => generateParticles(40))
  const [phase, setPhase] = useState<'appear' | 'celebrate' | 'fade'>('appear')

  useEffect(() => {
    playCelebrationSound()
    const t1 = setTimeout(() => setPhase('celebrate'), 100)
    const t2 = setTimeout(() => setPhase('fade'), 3500)
    const t3 = setTimeout(onComplete, 4500)
    return () => {
      clearTimeout(t1)
      clearTimeout(t2)
      clearTimeout(t3)
    }
  }, [onComplete])

  const stageName = STAGE_THRESHOLDS[stage].name

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none">
      <div
        className={`absolute inset-0 bg-black/20 transition-opacity duration-700 ${
          phase === 'fade' ? 'opacity-0' : 'opacity-100'
        }`}
      />

      {particles.map((p) => (
        <div
          key={p.id}
          className={`evolution-particle absolute ${phase === 'fade' ? 'evolution-particle-fade' : ''}`}
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            animationDelay: `${p.delay}s`,
            '--particle-color': p.color,
            '--particle-rotation': `${p.rotation}deg`,
          } as React.CSSProperties}
        >
          {p.type === 'star' ? (
            <span className="text-lg" style={{ color: p.color }}>✦</span>
          ) : (
            <div
              className="rounded-sm"
              style={{
                width: p.size,
                height: p.size * 0.6,
                backgroundColor: p.color,
                transform: `rotate(${p.rotation}deg)`,
              }}
            />
          )}
        </div>
      ))}

      <div
        className={`relative z-10 text-center evolution-text ${
          phase === 'appear' ? 'evolution-text-appear' :
          phase === 'celebrate' ? 'evolution-text-celebrate' :
          'evolution-text-fade'
        }`}
      >
        <div className="text-4xl mb-2">🎉</div>
        <div className="text-2xl font-bold text-white drop-shadow-lg mb-1">
          进化了！
        </div>
        <div className="text-lg text-white/90 drop-shadow-md">
          你的宠物成长为 <span className="font-bold text-yellow-300">{stageName}</span>
        </div>
        <div className="flex justify-center gap-2 mt-3">
          {STAGE_THRESHOLDS.map((t) => (
            <div
              key={t.stage}
              className={`w-3 h-3 rounded-full transition-all duration-500 ${
                t.stage <= stage
                  ? 'bg-yellow-400 scale-110 shadow-lg shadow-yellow-400/50'
                  : 'bg-white/30'
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
