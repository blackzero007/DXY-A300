import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { Settings, Trophy, PawPrint, BookOpen, Gamepad2, Puzzle, Share2, Users, Shirt, BarChart3 } from 'lucide-react'
import { PetDisplay, type ActionMood } from '@/components/PetDisplay'
import { StatusBar } from '@/components/StatusBar'
import { ActionButtons } from '@/components/ActionButtons'
import { NameModal } from '@/components/NameModal'
import { ShareModal } from '@/components/ShareModal'
import { FriendCodeModal } from '@/components/FriendCodeModal'
import { EvolutionCelebration } from '@/components/EvolutionCelebration'
import { AchievementNotification } from '@/components/AchievementNotification'
import { DailyTasks } from '@/components/DailyTasks'
import { CatchFoodGame } from '@/components/CatchFoodGame'
import { MemoryCardGame } from '@/components/MemoryCardGame'
import { AppearanceModal } from '@/components/AppearanceModal'
import { usePetStore } from '@/store/usePetStore'
import { useAchievementStore } from '@/store/useAchievementStore'
import { useDiaryStore } from '@/store/useDiaryStore'
import { PET_TYPE_INFO, type EvolutionStage } from '@/utils/storage'
import type { Achievement } from '@/utils/achievements'
import type { SharePetData } from '@/utils/share'

export default function Home() {
  const navigate = useNavigate()
  const [actionMood, setActionMood] = useState<ActionMood | null>(null)
  const [showNameModal, setShowNameModal] = useState(false)
  const [showShareModal, setShowShareModal] = useState(false)
  const [showFriendCodeModal, setShowFriendCodeModal] = useState(false)
  const [showAppearanceModal, setShowAppearanceModal] = useState(false)
  const [showCatchFoodGame, setShowCatchFoodGame] = useState(false)
  const [showMemoryCardGame, setShowMemoryCardGame] = useState(false)
  const [evolutionStage, setEvolutionStage] = useState<EvolutionStage | null>(null)
  const [unlockedAchievement, setUnlockedAchievement] = useState<Achievement | null>(null)
  const currentPet = usePetStore((s) => s.pets.find(p => p.id === s.currentPetId) || s.pets[0])
  const pets = usePetStore((s) => s.pets)
  const switchPet = usePetStore((s) => s.switchPet)
  const { setOnEvolution } = usePetStore()
  const { setOnAchievementUnlock, unlockedAchievements } = useAchievementStore()
  const diaryEvents = useDiaryStore((s) => s.events)

  const handleViewFriendPet = (data: SharePetData) => {
    setShowFriendCodeModal(false)
    navigate('/friend', { state: { petData: data } })
  }

  useEffect(() => {
    if (!currentPet.hasNamed) {
      setShowNameModal(true)
    } else {
      setShowNameModal(false)
    }
  }, [currentPet.hasNamed, currentPet.id])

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

  const handleAction = (actionMood: ActionMood) => {
    setActionMood(actionMood)
    setTimeout(() => setActionMood(null), 2000)
  }

  const isLowStatus = currentPet.hunger < 30 || currentPet.happiness < 30

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4 bg-gradient-to-br from-cream-50 via-peach-50 to-mint-50">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-peach-200/30 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-mint-200/30 rounded-full blur-3xl" />
      </div>

      <div className="relative w-full max-w-md">
        <div className="absolute -top-2 left-0 z-10 flex gap-2">
          <button
            onClick={() => setShowFriendCodeModal(true)}
            className="p-3 rounded-2xl bg-white/80 backdrop-blur-sm shadow-lg border border-white/50 text-purple-500 hover:text-purple-600 hover:bg-white transition-all"
            title="查看好友宠物"
          >
            <Users className="w-5 h-5" />
          </button>
        </div>

        <div className="absolute -top-2 right-0 z-10 flex gap-2">
          <button
            onClick={() => setShowAppearanceModal(true)}
            className="p-3 rounded-2xl bg-white/80 backdrop-blur-sm shadow-lg border border-white/50 text-purple-500 hover:text-purple-600 hover:bg-white transition-all"
            title="外观定制"
          >
            <Shirt className="w-5 h-5" />
          </button>
          <button
            onClick={() => setShowShareModal(true)}
            className="p-3 rounded-2xl bg-white/80 backdrop-blur-sm shadow-lg border border-white/50 text-pink-500 hover:text-pink-600 hover:bg-white transition-all"
            title="分享宠物"
          >
            <Share2 className="w-5 h-5" />
          </button>
          <button
            onClick={() => navigate('/pets')}
            className="relative p-3 rounded-2xl bg-white/80 backdrop-blur-sm shadow-lg border border-white/50 text-purple-500 hover:text-purple-600 hover:bg-white transition-all"
            title="宠物管理"
          >
            <PawPrint className="w-5 h-5" />
            {pets.length > 1 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-purple-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                {pets.length}
              </span>
            )}
          </button>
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
            onClick={() => navigate('/diary')}
            className="relative p-3 rounded-2xl bg-white/80 backdrop-blur-sm shadow-lg border border-white/50 text-amber-600 hover:text-amber-700 hover:bg-white transition-all"
            title="宠物日记"
          >
            <BookOpen className="w-5 h-5" />
            {diaryEvents.length > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-amber-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                {diaryEvents.length}
              </span>
            )}
          </button>
          <button
            onClick={() => navigate('/statistics')}
            className="p-3 rounded-2xl bg-white/80 backdrop-blur-sm shadow-lg border border-white/50 text-blue-500 hover:text-blue-600 hover:bg-white transition-all"
            title="数据统计"
          >
            <BarChart3 className="w-5 h-5" />
          </button>
          <button
            onClick={() => navigate('/settings')}
            className="p-3 rounded-2xl bg-white/80 backdrop-blur-sm shadow-lg border border-white/50 text-gray-600 hover:text-gray-800 hover:bg-white transition-all"
          >
            <Settings className="w-5 h-5" />
          </button>
        </div>

        {pets.length > 1 && (
          <div className="flex justify-center gap-2 mb-4">
            {pets.map((pet) => (
              <button
                key={pet.id}
                onClick={() => switchPet(pet.id)}
                className={`w-12 h-12 rounded-2xl flex items-center justify-center text-2xl transition-all duration-300 ${
                  pet.id === currentPet.id
                    ? 'bg-white shadow-lg scale-110 ring-2 ring-purple-300'
                    : 'bg-white/60 hover:bg-white/80 hover:scale-105'
                }`}
                title={pet.petName}
              >
                {PET_TYPE_INFO[pet.petType].emoji}
              </button>
            ))}
          </div>
        )}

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

          <div className="mt-4">
            <p className="text-xs font-medium text-gray-400 mb-2 text-center">迷你游戏</p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowCatchFoodGame(true)}
                className="flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-2xl text-white font-bold text-sm transition-all duration-200 shadow-md bg-gradient-to-b from-orange-400 to-orange-500 hover:from-orange-300 hover:to-orange-400 hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0.5"
              >
                <Gamepad2 className="w-4 h-4" />
                <span>接食物</span>
              </button>
              <button
                onClick={() => setShowMemoryCardGame(true)}
                className="flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-2xl text-white font-bold text-sm transition-all duration-200 shadow-md bg-gradient-to-b from-purple-400 to-purple-500 hover:from-purple-300 hover:to-purple-400 hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0.5"
              >
                <Puzzle className="w-4 h-4" />
                <span>记忆翻牌</span>
              </button>
            </div>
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

      <CatchFoodGame
        isOpen={showCatchFoodGame}
        onClose={() => setShowCatchFoodGame(false)}
      />

      <MemoryCardGame
        isOpen={showMemoryCardGame}
        onClose={() => setShowMemoryCardGame(false)}
      />

      <ShareModal
        isOpen={showShareModal}
        onClose={() => setShowShareModal(false)}
        pet={currentPet}
      />

      <FriendCodeModal
        isOpen={showFriendCodeModal}
        onClose={() => setShowFriendCodeModal(false)}
        onViewPet={handleViewFriendPet}
      />

      <AppearanceModal
        isOpen={showAppearanceModal}
        onClose={() => setShowAppearanceModal(false)}
      />
    </div>
  )
}
