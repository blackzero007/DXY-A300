import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Utensils, Gamepad2, Calendar, Flame, TrendingUp, BarChart3 } from 'lucide-react'
import { SimpleChart } from '@/components/SimpleChart'
import { usePetStore, type StatusChange } from '@/store/usePetStore'
import { useAchievementStore } from '@/store/useAchievementStore'
import { useDiaryStore } from '@/store/useDiaryStore'
import { PET_TYPE_INFO } from '@/utils/storage'

interface DailyValue {
  label: string
  hunger: number
  happiness: number
  date: Date
}

export default function Statistics() {
  const navigate = useNavigate()
  const [chartType, setChartType] = useState<'bar' | 'line'>('bar')
  const currentPet = usePetStore((s) => s.pets.find(p => p.id === s.currentPetId) || s.pets[0])
  const statusChanges = usePetStore((s) => s.statusChanges)
  const achievementState = useAchievementStore()
  const diaryEvents = useDiaryStore((s) => s.events)

  const { trendData, stats } = useMemo(() => {
    const now = new Date()
    const days: DailyValue[] = []

    for (let i = 6; i >= 0; i--) {
      const date = new Date(now)
      date.setDate(date.getDate() - i)
      date.setHours(23, 59, 59, 999)
      days.push({
        label: i === 0 ? '今天' : i === 1 ? '昨天' : `${date.getMonth() + 1}/${date.getDate()}`,
        hunger: currentPet.hunger,
        happiness: currentPet.happiness,
        date: new Date(date.getFullYear(), date.getMonth(), date.getDate()),
      })
    }

    const petStatusChanges = statusChanges.filter((sc: StatusChange) => sc.petId === currentPet.id)
    const sortedChanges = [...petStatusChanges].sort((a, b) => b.timestamp - a.timestamp)

    let currentHunger = currentPet.hunger
    let currentHappiness = currentPet.happiness

    for (let i = days.length - 1; i >= 0; i--) {
      const dayEnd = days[i].date.getTime() + 24 * 60 * 60 * 1000 - 1
      const dayStart = days[i].date.getTime()

      const dayChanges = sortedChanges.filter(sc => sc.timestamp >= dayStart && sc.timestamp <= dayEnd)

      for (const change of dayChanges) {
        if (change.type === 'hunger') {
          currentHunger -= change.amount
        } else {
          currentHappiness -= change.amount
        }
      }

      days[i].hunger = Math.max(0, Math.min(100, Math.round(currentHunger)))
      days[i].happiness = Math.max(0, Math.min(100, Math.round(currentHappiness)))

      const prevDayEnd = dayStart - 1
      const prevDayChanges = sortedChanges.filter(sc => sc.timestamp > dayEnd && sc.timestamp <= prevDayEnd)
      for (const change of prevDayChanges) {
        if (change.type === 'hunger') {
          currentHunger -= change.amount
        } else {
          currentHappiness -= change.amount
        }
      }
    }

    const careDates = new Set<string>()
    const petDiaryEvents = diaryEvents.filter(e => e.petId === currentPet.id)
    petDiaryEvents.forEach(event => {
      const date = new Date(event.timestamp).toDateString()
      careDates.add(date)
    })

    const careDays = careDates.size

    let maxStreak = 0
    let currentStreak = 0
    const sortedDates = Array.from(careDates).sort((a, b) => new Date(a).getTime() - new Date(b).getTime())

    for (let i = 0; i < sortedDates.length; i++) {
      if (i === 0) {
        currentStreak = 1
      } else {
        const prev = new Date(sortedDates[i - 1])
        const curr = new Date(sortedDates[i])
        const diffDays = Math.round((curr.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24))
        if (diffDays === 1) {
          currentStreak++
        } else if (diffDays > 1) {
          currentStreak = 1
        }
      }
      maxStreak = Math.max(maxStreak, currentStreak)
    }

    const storedMax = achievementState.maxConsecutiveDays || 0
    const finalMaxStreak = Math.max(maxStreak, storedMax)

    return {
      trendData: days,
      stats: {
        totalFeedCount: currentPet.totalFeedCount,
        totalPlayCount: currentPet.totalPlayCount,
        careDays,
        currentStreak: achievementState.consecutiveDays || 0,
        maxStreak: finalMaxStreak,
      },
    }
  }, [currentPet, statusChanges, achievementState, diaryEvents])

  const hungerChartData = trendData.map(d => ({ label: d.label, value: d.hunger }))
  const happinessChartData = trendData.map(d => ({ label: d.label, value: d.happiness }))

  const statCards = [
    {
      icon: <Utensils className="w-6 h-6" />,
      label: '累计喂食',
      value: stats.totalFeedCount,
      unit: '次',
      color: 'from-orange-400 to-orange-500',
      bg: 'bg-orange-50',
      text: 'text-orange-600',
    },
    {
      icon: <Gamepad2 className="w-6 h-6" />,
      label: '累计玩耍',
      value: stats.totalPlayCount,
      unit: '次',
      color: 'from-purple-400 to-purple-500',
      bg: 'bg-purple-50',
      text: 'text-purple-600',
    },
    {
      icon: <Calendar className="w-6 h-6" />,
      label: '照料天数',
      value: stats.careDays,
      unit: '天',
      color: 'from-mint-400 to-mint-500',
      bg: 'bg-mint-50',
      text: 'text-mint-600',
    },
    {
      icon: <Flame className="w-6 h-6" />,
      label: '当前连续',
      value: stats.currentStreak,
      unit: '天',
      color: 'from-red-400 to-red-500',
      bg: 'bg-red-50',
      text: 'text-red-600',
    },
    {
      icon: <TrendingUp className="w-6 h-6" />,
      label: '最高连续',
      value: stats.maxStreak,
      unit: '天',
      color: 'from-amber-400 to-amber-500',
      bg: 'bg-amber-50',
      text: 'text-amber-600',
    },
  ]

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
            <h1 className="flex-1 text-center text-xl font-bold text-gray-800 -ml-8">数据统计</h1>
          </div>

          <div className="p-4 bg-gradient-to-r from-peach-50 to-mint-50 border-b border-gray-100">
            <div className="flex items-center gap-3">
              <div className="w-14 h-14 rounded-2xl bg-white flex items-center justify-center text-3xl shadow-md">
                {PET_TYPE_INFO[currentPet.petType].emoji}
              </div>
              <div>
                <h2 className="font-bold text-gray-800">{currentPet.petName}</h2>
                <p className="text-sm text-gray-500">共互动 {stats.totalFeedCount + stats.totalPlayCount} 次</p>
              </div>
            </div>
          </div>

          <div className="p-6 space-y-6 max-h-[65vh] overflow-y-auto">
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-gray-800 flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-peach-500" />
                  近7天状态趋势
                </h3>
                <div className="flex bg-gray-100 rounded-xl p-1">
                  <button
                    onClick={() => setChartType('bar')}
                    className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${
                      chartType === 'bar'
                        ? 'bg-white shadow text-gray-800'
                        : 'text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    柱状图
                  </button>
                  <button
                    onClick={() => setChartType('line')}
                    className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${
                      chartType === 'line'
                        ? 'bg-white shadow text-gray-800'
                        : 'text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    折线图
                  </button>
                </div>
              </div>

              <div className="space-y-4">
                <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-3 h-3 rounded-full bg-orange-400" />
                    <span className="text-sm font-medium text-gray-700">饱食度</span>
                  </div>
                  <SimpleChart
                    data={hungerChartData}
                    type={chartType}
                    color="#FB923C"
                    maxValue={100}
                    height={140}
                  />
                </div>

                <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-3 h-3 rounded-full bg-purple-400" />
                    <span className="text-sm font-medium text-gray-700">快乐度</span>
                  </div>
                  <SimpleChart
                    data={happinessChartData}
                    type={chartType}
                    color="#A78BFA"
                    maxValue={100}
                    height={140}
                  />
                </div>
              </div>
            </div>

            <div>
              <h3 className="font-bold text-gray-800 mb-4">累计统计</h3>
              <div className="grid grid-cols-2 gap-3">
                {statCards.map((card, index) => (
                  <div
                    key={index}
                    className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100"
                  >
                    <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${card.color} flex items-center justify-center text-white mb-3`}>
                      {card.icon}
                    </div>
                    <p className="text-xs text-gray-500 mb-1">{card.label}</p>
                    <p className={`text-2xl font-bold ${card.text}`}>
                      {card.value}
                      <span className="text-sm font-normal text-gray-400 ml-1">{card.unit}</span>
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-gradient-to-r from-peach-50 via-mint-50 to-purple-50 rounded-2xl p-4 border border-gray-100">
              <p className="text-center text-xs text-gray-500">
                数据统计基于你的照料记录，继续加油哦~
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
