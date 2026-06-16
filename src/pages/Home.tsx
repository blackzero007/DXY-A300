import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { Settings, Trophy } from 'lucide-react'
import { PetDisplay } from '@/components/PetDisplay'
import { StatusBar } from '@/components/StatusBar'
import { ActionButtons } from '@/components/ActionButtons'
import { NameModal } from '@/components/NameModal'
import { EvolutionCelebration } from '@/components/EvolutionCelebration'
import { AchievementNotification } from '@/components/AchievementNotification'
import { DailyTasks } from '@/components/DailyTasks'
import { usePetDecay } from '@/hooks/usePetDecay'
import { usePetStore } from '@/store/usePetStore'
import { useAchievementStore } from '@/store/useAchievementStore'
import { useTaskStore } from '@/store/useTaskStore'
import { type EvolutionStage } from '@/utils/storage'
import type { Achievement } from '@/utils/achievements'

export default function Home() {
  usePetDecay()
  const navigate = useNavigate()
  const [actionMood, setActionMood] = useState<'eating' | 'playing' | null>(null)
  const [showNameModal, setShowNameModal] = useState(false)
  const [evolutionStage, setEvolutionStage] = useState<EvolutionStage | null>(null)
  const [unlockedAchievement, setUnlockedAchievement] = useState<Achievement | null>(null)
  const { hunger, happiness, hasNamed, setOnEvolution } = usePetStore()
  const { setOnAchievementUnlock, unlockedAchievements } = useAchievementStore()

  useEffect(() => {
    if (!hasNamed) {
      setShowNameModal(true)
    } else {
      setShowNameModal(false)
    }
  }, [hasNamed])

  const handleEvolution = useCallback((stage: EvolutionStage) => {
    setEvolutionStage(stage)
  }, [])

  const handleAchievementUnlock = useCallback((achievement: Achievement) => {
    setUnlockedAchievement(achievement)
  }, [])

  useEffect(() => {
    setOnEvolution(handleEvolution)
    setOnAchievementUnlock(handleAchievementUnlock)
    return () => {
      setOnEvolution(undefined)
      setOnAchievementUnlock(undefined)
    }
  }, [setOnEvolution, setOnAchievementUnlock, handleEvolution, handleAchievementUnlock])

  const handleAction = (action: 'feed' | 'play') => {
    setActionMood(action === 'feed' ? 'eating' : 'playing')
    setTimeout(() => setActionMood(null), 1000)
  }

  const isLowStatus = hunger < 30 || happiness < 30

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4 bg-gradient-to-br from-cream-50 via-peach-50 to-mint-50">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-peach-200/30 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-mint-200/30 rounded-full blur-3xl" />
      </div>

      <div className="relative w-full max-w-md">
        <div className="absolute -top-2 right-0 z-10 flex gap-2">
          <button
            onClick={() => navigate('/achievements')}
            className="relative p-3 rounded-2xl bg-white/80 backdrop-blur-sm shadow-lg border border-white/50 text-amber-500 hover:text-amber-600 hover:bg-white transition-all"
          >
            <Trophy className="w-5 h-5" />
            {unlockedAchievements.length > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-amber-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                {unlockedAchievements.length}
              </span>
            )}
          </button>
          <button
            onClick={() => navigate('/settings')}
            className="p-3 rounded-2xl bg-white/80 backdrop-blur-sm shadow-lg border border-white/50 text-gray-600 hover:text-gray-800 hover:bg-white transition-all"
          >
            <Settings className="w-5 h-5" />
          </button>
        </div>

        <div className={`bg-white/80 backdrop-blur-sm rounded-3xl shadow-2xl p-8 border border-white/50 transition-all duration-500 ${isLowStatus ? 'ring-2 ring-red-300/50' : ''}`}>
          <div className="mb-8">
            <PetDisplay actionMood={actionMood} />
          </div>

          <div className="mb-8">
            <StatusBar />
          </div>

          <ActionButtons onAction={handleAction} />

          <div className="mt-4">
            <DailyTasks />
          </div>

          <p className="text-center text-gray-400 text-xs mt-6">
            记得定时照顾你的小宠物哦~
          </p>
        </div>
      </div>

      <NameModal
        isOpen={showNameModal}
        onClose={() => setShowNameModal(false)}
        showCancel={false}
      />

      {evolutionStage !== null && (
        <EvolutionCelebration
          stage={evolutionStage}
          onComplete={() => setEvolutionStage(null)}
        />
      )}

      <AchievementNotification
        achievement={unlockedAchievement}
        onComplete={() => setUnlockedAchievement(null)}
      />
    </div>
  )
}
