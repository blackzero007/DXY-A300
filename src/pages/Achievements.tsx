import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Trophy, Lock, Flame } from 'lucide-react'
import { usePetStore } from '@/store/usePetStore'
import { useAchievementStore } from '@/store/useAchievementStore'
import {
  ACHIEVEMENTS,
  RARITY_COLORS,
  RARITY_NAMES,
  getAchievementProgress,
  type AchievementCheckState,
} from '@/utils/achievements'
import { computeStage } from '@/utils/storage'

const CATEGORY_NAMES = {
  first: '初次成就',
  count: '累计成就',
  streak: '连续成就',
  special: '特殊成就',
  evolution: '进化成就',
}

const CATEGORY_ICONS = {
  first: '🌟',
  count: '📊',
  streak: '🔥',
  special: '✨',
  evolution: '🧬',
}

export default function Achievements() {
  const navigate = useNavigate()
  const currentPet = usePetStore((s) => s.pets.find(p => p.id === s.currentPetId) || s.pets[0])
  const achievementState = useAchievementStore()

  const checkState: AchievementCheckState = useMemo(
    () => ({
      totalFeedCount: currentPet.totalFeedCount,
      totalPlayCount: currentPet.totalPlayCount,
      hunger: currentPet.hunger,
      happiness: currentPet.happiness,
      hasNamed: currentPet.hasNamed,
      evolutionStage: computeStage(currentPet.totalFeedCount + currentPet.totalPlayCount),
      consecutiveDays: achievementState.consecutiveDays,
      currentHour: new Date().getHours(),
    }),
    [currentPet, achievementState.consecutiveDays]
  )

  const achievementsByCategory = useMemo(() => {
    const grouped: Record<string, typeof ACHIEVEMENTS> = {}
    ACHIEVEMENTS.forEach((a) => {
      if (!grouped[a.category]) {
        grouped[a.category] = []
      }
      grouped[a.category].push(a)
    })
    return grouped
  }, [])

  const unlockedCount = achievementState.unlockedAchievements.length
  const totalCount = ACHIEVEMENTS.length
  const progressPercent = Math.round((unlockedCount / totalCount) * 100)

  const getUnlockedAt = (achievementId: string) => {
    const record = achievementState.unlockedAchievements.find((a) => a.id === achievementId)
    return record?.unlockedAt
  }

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp)
    return `${date.getFullYear()}/${String(date.getMonth() + 1).padStart(2, '0')}/${String(date.getDate()).padStart(2, '0')}`
  }

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-cream-50 via-peach-50 to-mint-50">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-peach-200/30 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-mint-200/30 rounded-full blur-3xl" />
      </div>

      <div className="relative w-full max-w-md mx-auto p-4">
        <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-2xl border border-white/50 overflow-hidden">
          <div className="flex items-center p-6 border-b border-gray-100">
            <button
              onClick={() => navigate('/settings')}
              className="p-2 -ml-2 rounded-xl hover:bg-gray-100 transition-colors"
            >
              <ArrowLeft className="w-6 h-6 text-gray-600" />
            </button>
            <h1 className="flex-1 text-center text-xl font-bold text-gray-800 -ml-8">成就徽章</h1>
          </div>

          <div className="p-6 bg-gradient-to-r from-amber-50 to-orange-50 border-b border-gray-100">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center shadow-lg">
                <Trophy className="w-8 h-8 text-white" />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-2xl font-bold text-gray-800">{unlockedCount}</span>
                  <span className="text-gray-400">/ {totalCount}</span>
                </div>
                <p className="text-sm text-gray-500 mb-2">已解锁成就</p>
                <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-amber-400 to-orange-500 rounded-full transition-all duration-500"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
                <p className="text-xs text-gray-400 mt-1">完成度 {progressPercent}%</p>
              </div>
            </div>

            {achievementState.consecutiveDays > 0 && (
              <div className="mt-4 flex items-center gap-2 px-4 py-2 bg-white/60 rounded-xl">
                <Flame className="w-5 h-5 text-orange-500" />
                <span className="text-sm text-gray-600">
                  连续照顾 <span className="font-bold text-orange-500">{achievementState.consecutiveDays}</span> 天
                </span>
              </div>
            )}
          </div>

          <div className="p-6 space-y-6 max-h-[60vh] overflow-y-auto">
            {Object.entries(achievementsByCategory).map(([category, achievements]) => (
              <div key={category}>
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-lg">{CATEGORY_ICONS[category as keyof typeof CATEGORY_ICONS]}</span>
                  <h2 className="text-base font-bold text-gray-800">
                    {CATEGORY_NAMES[category as keyof typeof CATEGORY_NAMES]}
                  </h2>
                  <span className="text-xs text-gray-400">
                    ({achievements.filter((a) => getUnlockedAt(a.id)).length}/{achievements.length})
                  </span>
                </div>

                <div className="space-y-3">
                  {achievements.map((achievement) => {
                    const progress = getAchievementProgress(achievement, checkState)
                    const unlocked = !!getUnlockedAt(achievement.id)
                    const rarityColors = RARITY_COLORS[achievement.rarity]
                    const rarityName = RARITY_NAMES[achievement.rarity]
                    const unlockedAt = getUnlockedAt(achievement.id)

                    return (
                      <div
                        key={achievement.id}
                        className={`relative p-4 rounded-2xl border-2 transition-all ${
                          unlocked
                            ? `${rarityColors.bg} ${rarityColors.border} ${rarityColors.glow} shadow-md`
                            : 'bg-gray-50 border-gray-200'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <div
                            className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${
                              unlocked ? `${rarityColors.bg}` : 'bg-gray-200'
                            }`}
                          >
                            {unlocked ? (
                              <span className="text-2xl">{achievement.icon}</span>
                            ) : (
                              <Lock className="w-5 h-5 text-gray-400" />
                            )}
                          </div>

                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <h3
                                className={`font-bold ${
                                  unlocked ? rarityColors.text : 'text-gray-400'
                                }`}
                              >
                                {achievement.name}
                              </h3>
                              <span
                                className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                                  unlocked
                                    ? `${rarityColors.bg} ${rarityColors.text} border ${rarityColors.border}`
                                    : 'bg-gray-200 text-gray-400'
                                }`}
                              >
                                {rarityName}
                              </span>
                            </div>

                            <p className={`text-sm mb-2 ${unlocked ? 'text-gray-600' : 'text-gray-400'}`}>
                              {achievement.description}
                            </p>

                            {!unlocked && progress.total > 1 && (
                              <div className="space-y-1">
                                <div className="flex justify-between text-xs text-gray-400">
                                  <span>进度</span>
                                  <span>
                                    {progress.current} / {progress.total}
                                  </span>
                                </div>
                                <div className="w-full h-1.5 bg-gray-200 rounded-full overflow-hidden">
                                  <div
                                    className="h-full bg-gray-400 rounded-full transition-all"
                                    style={{ width: `${(progress.current / progress.total) * 100}%` }}
                                  />
                                </div>
                              </div>
                            )}

                            {unlocked && unlockedAt && (
                              <p className="text-xs text-gray-400">
                                🎉 {formatDate(unlockedAt)} 解锁
                              </p>
                            )}
                          </div>
                        </div>

                        {unlocked && (
                          <div className="absolute top-2 right-2">
                            <Trophy className={`w-4 h-4 ${rarityColors.text}`} />
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
