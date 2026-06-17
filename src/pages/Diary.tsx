import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, BookOpen, Cookie, Gamepad2, Sparkles, LogIn, Edit3, Calendar, ChevronLeft, ChevronRight } from 'lucide-react'
import { usePetStore } from '@/store/usePetStore'
import { useDiaryStore } from '@/store/useDiaryStore'
import { PET_TYPE_INFO, type DiaryEvent, type DiaryEventType } from '@/utils/storage'

const EVENT_ICONS: Record<DiaryEventType, React.ReactNode> = {
  feed: <Cookie className="w-5 h-5" />,
  play: <Gamepad2 className="w-5 h-5" />,
  evolution: <Sparkles className="w-5 h-5" />,
  offline_return: <LogIn className="w-5 h-5" />,
  rename: <Edit3 className="w-5 h-5" />,
}

const EVENT_COLORS: Record<DiaryEventType, { bg: string; border: string; text: string; dot: string }> = {
  feed: {
    bg: 'bg-orange-50',
    border: 'border-orange-200',
    text: 'text-orange-600',
    dot: 'bg-orange-400',
  },
  play: {
    bg: 'bg-green-50',
    border: 'border-green-200',
    text: 'text-green-600',
    dot: 'bg-green-400',
  },
  evolution: {
    bg: 'bg-purple-50',
    border: 'border-purple-200',
    text: 'text-purple-600',
    dot: 'bg-purple-400',
  },
  offline_return: {
    bg: 'bg-blue-50',
    border: 'border-blue-200',
    text: 'text-blue-600',
    dot: 'bg-blue-400',
  },
  rename: {
    bg: 'bg-pink-50',
    border: 'border-pink-200',
    text: 'text-pink-600',
    dot: 'bg-pink-400',
  },
}

const EVENT_NAMES: Record<DiaryEventType, string> = {
  feed: '喂食',
  play: '玩耍',
  evolution: '进化',
  offline_return: '归来',
  rename: '命名',
}

export default function Diary() {
  const navigate = useNavigate()
  const pets = usePetStore((s) => s.pets)
  const diaryStore = useDiaryStore()
  const [selectedDate, setSelectedDate] = useState<Date>(new Date())
  const [selectedPetId, setSelectedPetId] = useState<string | 'all'>('all')

  const availableDates = useMemo(() => {
    return diaryStore.getAvailableDates()
  }, [diaryStore])

  const filteredEvents = useMemo(() => {
    let events = diaryStore.getEventsByDate(selectedDate)
    if (selectedPetId !== 'all') {
      events = events.filter((e) => e.petId === selectedPetId)
    }
    return events.sort((a, b) => b.timestamp - a.timestamp)
  }, [diaryStore, selectedDate, selectedPetId])

  const formatTime = (timestamp: number) => {
    const date = new Date(timestamp)
    return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
  }

  const formatDateFull = (date: Date) => {
    const year = date.getFullYear()
    const month = date.getMonth() + 1
    const day = date.getDate()
    const weekDays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
    return `${year}年${month}月${day}日 ${weekDays[date.getDay()]}`
  }

  const changeDate = (days: number) => {
    const newDate = new Date(selectedDate)
    newDate.setDate(newDate.getDate() + days)
    setSelectedDate(newDate)
  }

  const getPetInfo = (petId: string) => {
    const pet = pets.find((p) => p.id === petId)
    if (!pet) return null
    return {
      name: pet.petName,
      emoji: PET_TYPE_INFO[pet.petType].emoji,
    }
  }

  const isToday = (date: Date) => {
    const today = new Date()
    return date.toDateString() === today.toDateString()
  }

  const isSameDay = (date1: Date, date2: Date) => {
    return date1.toDateString() === date2.toDateString()
  }

  const eventCounts = useMemo(() => {
    const counts: Record<DiaryEventType, number> = {
      feed: 0,
      play: 0,
      evolution: 0,
      offline_return: 0,
      rename: 0,
    }
    filteredEvents.forEach((e) => {
      counts[e.type]++
    })
    return counts
  }, [filteredEvents])

  const renderEventDetails = (event: DiaryEvent) => {
    if (!event.details) return null

    const details = event.details
    const parts: string[] = []

    if (event.type === 'feed' || event.type === 'play') {
      const statName = event.type === 'feed' ? '饱食度' : '心情'
      const before = event.type === 'feed' ? details.hungerBefore : details.happinessBefore
      const after = event.type === 'feed' ? details.hungerAfter : details.happinessAfter
      const change = (after as number) - (before as number)
      parts.push(`${statName}: ${before} → ${after} (${change > 0 ? '+' : ''}${change})`)
    }

    if (event.type === 'evolution') {
      parts.push(`成长值: ${details.totalActionCount}`)
    }

    if (event.type === 'offline_return') {
      const hungerChange = details.hungerChange as number
      const happinessChange = details.happinessChange as number
      if (hungerChange !== 0) {
        parts.push(`饱食度: ${details.hungerBefore} → ${details.hungerAfter} (${hungerChange > 0 ? '+' : ''}${hungerChange})`)
      }
      if (happinessChange !== 0) {
        parts.push(`心情: ${details.happinessBefore} → ${details.happinessAfter} (${happinessChange > 0 ? '+' : ''}${happinessChange})`)
      }
    }

    if (event.type === 'rename') {
      parts.push(`${details.oldName} → ${details.newName}`)
    }

    return parts.length > 0 ? (
      <p className="text-xs text-gray-400 mt-1">{parts.join(' | ')}</p>
    ) : null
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
              onClick={() => navigate('/')}
              className="p-2 -ml-2 rounded-xl hover:bg-gray-100 transition-colors"
            >
              <ArrowLeft className="w-6 h-6 text-gray-600" />
            </button>
            <h1 className="flex-1 text-center text-xl font-bold text-gray-800 -ml-8">宠物日记</h1>
          </div>

          <div className="p-4 bg-gradient-to-r from-amber-50 to-orange-50 border-b border-gray-100">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center shadow-lg">
                <BookOpen className="w-6 h-6 text-white" />
              </div>
              <div className="flex-1">
                <p className="text-sm text-gray-600">今日记录</p>
                <p className="text-xl font-bold text-gray-800">{filteredEvents.length} 条事件</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {(['feed', 'play', 'evolution', 'offline_return', 'rename'] as DiaryEventType[]).map((type) => (
                eventCounts[type] > 0 && (
                  <div
                    key={type}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full ${EVENT_COLORS[type].bg} ${EVENT_COLORS[type].border} border`}
                  >
                    <span className={EVENT_COLORS[type].text}>{EVENT_ICONS[type]}</span>
                    <span className={`text-xs font-medium ${EVENT_COLORS[type].text}`}>
                      {EVENT_NAMES[type]} ×{eventCounts[type]}
                    </span>
                  </div>
                )
              ))}
            </div>
          </div>

          <div className="p-4 border-b border-gray-100 space-y-3">
            <div className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-gray-400" />
              <span className="text-sm font-medium text-gray-600">选择日期</span>
            </div>

            <div className="flex items-center justify-between">
              <button
                onClick={() => changeDate(-1)}
                className="p-2 rounded-xl hover:bg-gray-100 transition-colors"
              >
                <ChevronLeft className="w-5 h-5 text-gray-600" />
              </button>

              <div className="text-center">
                <p className="text-base font-bold text-gray-800">{formatDateFull(selectedDate)}</p>
                {!isToday(selectedDate) && (
                  <button
                    onClick={() => setSelectedDate(new Date())}
                    className="text-xs text-amber-500 hover:text-amber-600 mt-1"
                  >
                    返回今天
                  </button>
                )}
              </div>

              <button
                onClick={() => changeDate(1)}
                disabled={isToday(selectedDate)}
                className="p-2 rounded-xl hover:bg-gray-100 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
              >
                <ChevronRight className="w-5 h-5 text-gray-600" />
              </button>
            </div>

            {availableDates.length > 0 && (
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs text-gray-400">有记录的日期:</span>
                {availableDates.slice(0, 5).map((date) => (
                  <button
                    key={date.toISOString()}
                    onClick={() => setSelectedDate(date)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                      isSameDay(selectedDate, date)
                        ? 'bg-amber-500 text-white shadow-md'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {`${date.getMonth() + 1}/${date.getDate()}`}
                  </button>
                ))}
                {availableDates.length > 5 && (
                  <span className="text-xs text-gray-400">...</span>
                )}
              </div>
            )}
          </div>

          <div className="p-4 border-b border-gray-100">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-sm font-medium text-gray-600">筛选宠物</span>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setSelectedPetId('all')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-medium transition-all ${
                  selectedPetId === 'all'
                    ? 'bg-amber-500 text-white shadow-md'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                全部
              </button>
              {pets.map((pet) => (
                <button
                  key={pet.id}
                  onClick={() => setSelectedPetId(pet.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-medium transition-all ${
                    selectedPetId === pet.id
                      ? 'bg-amber-500 text-white shadow-md'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  <span>{PET_TYPE_INFO[pet.petType].emoji}</span>
                  <span>{pet.petName}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="p-4 max-h-[50vh] overflow-y-auto">
            {filteredEvents.length === 0 ? (
              <div className="text-center py-12">
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-100 flex items-center justify-center">
                  <BookOpen className="w-8 h-8 text-gray-300" />
                </div>
                <p className="text-gray-400 text-sm">今天还没有记录</p>
                <p className="text-gray-300 text-xs mt-1">喂食、玩耍都会自动记录哦~</p>
              </div>
            ) : (
              <div className="relative">
                <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-gray-200" />

                <div className="space-y-4">
                  {filteredEvents.map((event) => {
                    const colors = EVENT_COLORS[event.type]
                    const petInfo = getPetInfo(event.petId)

                    return (
                      <div key={event.id} className="relative pl-14">
                        <div
                          className={`absolute left-4 w-5 h-5 rounded-full ${colors.dot} border-4 border-white shadow-md`}
                          style={{ transform: 'translateX(-50%)' }}
                        />

                        <div
                          className={`p-4 rounded-2xl border-2 ${colors.bg} ${colors.border} transition-all hover:shadow-md`}
                        >
                          <div className="flex items-start justify-between mb-1">
                            <div className="flex items-center gap-2">
                              <div className={`p-1.5 rounded-lg ${colors.bg} ${colors.text}`}>
                                {EVENT_ICONS[event.type]}
                              </div>
                              <span className={`text-sm font-bold ${colors.text}`}>
                                {EVENT_NAMES[event.type]}
                              </span>
                              {petInfo && pets.length > 1 && (
                                <span className="text-xs text-gray-400 flex items-center gap-1">
                                  <span>{petInfo.emoji}</span>
                                  <span>{petInfo.name}</span>
                                </span>
                              )}
                            </div>
                            <span className="text-xs text-gray-400 font-mono">
                              {formatTime(event.timestamp)}
                            </span>
                          </div>

                          <p className="text-sm text-gray-700 ml-9">{event.description}</p>

                          {renderEventDetails(event)}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
