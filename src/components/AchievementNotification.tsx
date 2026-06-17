import { useEffect, useState } from 'react'
import { Trophy, X } from 'lucide-react'
import { type Achievement, RARITY_COLORS, RARITY_NAMES } from '@/utils/achievements'
import { playCelebrationSound } from '@/utils/sound'

interface AchievementNotificationProps {
  achievement: Achievement | null
  onComplete: () => void
}

const PARTICLE_COLORS = {
  common: ['#9CA3AF', '#D1D5DB', '#6B7280'],
  rare: ['#3B82F6', '#60A5FA', '#93C5FD'],
  epic: ['#8B5CF6', '#A78BFA', '#C4B5FD'],
  legendary: ['#F59E0B', '#FBBF24', '#FCD34D'],
}

function generateParticles(count: number, colors: string[]) {
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    x: 50 + (Math.random() - 0.5) * 60,
    y: 50 + (Math.random() - 0.5) * 40,
    targetX: (Math.random() - 0.5) * 200,
    targetY: -100 - Math.random() * 100,
    color: colors[Math.floor(Math.random() * colors.length)],
    delay: Math.random() * 0.5,
    size: Math.random() * 6 + 3,
  }))
}

export function AchievementNotification({ achievement, onComplete }: AchievementNotificationProps) {
  const [phase, setPhase] = useState<'hidden' | 'appear' | 'show' | 'fade'>('hidden')
  const [particles, setParticles] = useState<Array<{ id: number; x: number; y: number; targetX: number; targetY: number; color: string; delay: number; size: number }>>([])

  useEffect(() => {
    if (achievement) {
      const colors = PARTICLE_COLORS[achievement.rarity]
      setParticles(generateParticles(20, colors))
      setPhase('appear')
      playCelebrationSound()
      const t1 = setTimeout(() => setPhase('show'), 300)
      const t2 = setTimeout(() => setPhase('fade'), 3000)
      const t3 = setTimeout(onComplete, 3800)
      return () => {
        clearTimeout(t1)
        clearTimeout(t2)
        clearTimeout(t3)
      }
    }
  }, [achievement, onComplete])

  if (!achievement) return null

  const rarityColors = RARITY_COLORS[achievement.rarity]
  const rarityName = RARITY_NAMES[achievement.rarity]

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none">
      <div
        className={`absolute inset-0 bg-black/20 backdrop-blur-sm transition-opacity duration-300 ${
          phase === 'appear' || phase === 'show' ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {particles.map((p) => (
        <div
          key={p.id}
          className={`absolute rounded-full achievement-particle ${phase === 'fade' ? 'achievement-particle-fade' : ''}`}
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            width: p.size,
            height: p.size,
            backgroundColor: p.color,
            animationDelay: `${p.delay}s`,
            boxShadow: `0 0 ${p.size * 2}px ${p.color}`,
            '--particle-x': `${p.targetX}px`,
            '--particle-y': `${p.targetY}px`,
          } as React.CSSProperties}
        />
      ))}

      <div
        className={`relative z-10 pointer-events-auto transform transition-all duration-500 ${
          phase === 'appear'
            ? 'scale-50 opacity-0 translate-y-8'
            : phase === 'show'
            ? 'scale-100 opacity-100 translate-y-0'
            : 'scale-75 opacity-0 -translate-y-8'
        }`}
      >
        <div
          className={`w-72 ${rarityColors.bg} backdrop-blur-sm rounded-3xl shadow-2xl ${rarityColors.glow} border-2 ${rarityColors.border} overflow-hidden`}
        >
          <div className={`h-2 ${rarityColors.border.replace('border', 'bg')}`} />

          <div className="p-6 text-center">
            <div className="flex justify-center mb-1">
              <span className={`text-xs font-bold px-3 py-1 rounded-full ${rarityColors.bg} ${rarityColors.text} border ${rarityColors.border}`}>
                {rarityName}成就
              </span>
            </div>

            <div className="text-6xl mb-3 animate-bounce">
              {achievement.icon}
            </div>

            <div className="flex items-center justify-center gap-2 mb-2">
              <Trophy className={`w-5 h-5 ${rarityColors.text}`} />
              <h3 className="text-xl font-bold text-gray-800">成就解锁！</h3>
            </div>

            <h4 className={`text-lg font-bold mb-1 ${rarityColors.text}`}>
              {achievement.name}
            </h4>

            <p className="text-sm text-gray-500">
              {achievement.description}
            </p>

            <button
              onClick={onComplete}
              className="mt-4 px-6 py-2 rounded-xl bg-white/80 hover:bg-white text-gray-600 text-sm font-medium transition-colors border border-gray-200"
            >
              <span className="flex items-center gap-1">
                <X className="w-4 h-4" />
                知道了
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
