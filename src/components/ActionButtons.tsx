import { useState, useEffect, useRef, useCallback } from 'react'
import { Cookie, Gamepad2, ChevronDown, X } from 'lucide-react'
import { usePetStore, FOOD_INFO, PLAY_INFO, type FoodType, type PlayType } from '@/store/usePetStore'
import type { ActionMood } from '@/components/PetDisplay'
import { playChewSound, playBellSound, playTeaserSound } from '@/utils/sound'

const COOLDOWN_MS = 3000

const FOOD_OPTIONS: { type: FoodType; emoji: string; label: string; amount: number }[] = [
  { type: 'catfood', emoji: '🍚', label: '猫粮', amount: FOOD_INFO.catfood.amount },
  { type: 'can', emoji: '🥫', label: '罐头', amount: FOOD_INFO.can.amount },
  { type: 'snack', emoji: '🍪', label: '零食', amount: FOOD_INFO.snack.amount },
]

const PLAY_OPTIONS: { type: PlayType; emoji: string; label: string; amount: number }[] = [
  { type: 'ball', emoji: '⚽', label: '抛球', amount: PLAY_INFO.ball.amount },
  { type: 'wand', emoji: '🪶', label: '逗猫棒', amount: PLAY_INFO.wand.amount },
  { type: 'walk', emoji: '🚶', label: '散步', amount: PLAY_INFO.walk.amount },
]

const FOOD_ACTION_MOOD_MAP: Record<FoodType, ActionMood> = {
  catfood: 'eating-catfood',
  can: 'eating-can',
  snack: 'eating-snack',
}

const PLAY_ACTION_MOOD_MAP: Record<PlayType, ActionMood> = {
  ball: 'playing-ball',
  wand: 'playing-wand',
  walk: 'playing-walk',
}

interface ActionButtonsProps {
  onAction: (actionMood: ActionMood) => void
}

export function ActionButtons({ onAction }: ActionButtonsProps) {
  const feed = usePetStore((state) => state.feed)
  const play = usePetStore((state) => state.play)

  const [feedCooldown, setFeedCooldown] = useState(false)
  const [playCooldown, setPlayCooldown] = useState(false)
  const [feedCooldownLeft, setFeedCooldownLeft] = useState(0)
  const [playCooldownLeft, setPlayCooldownLeft] = useState(0)
  const [showFoodMenu, setShowFoodMenu] = useState(false)
  const [showPlayMenu, setShowPlayMenu] = useState(false)

  const feedTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const playTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const feedIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const playIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const feedCooldownStartRef = useRef(0)
  const playCooldownStartRef = useRef(0)

  const closeAllMenus = useCallback(() => {
    setShowFoodMenu(false)
    setShowPlayMenu(false)
  }, [])

  useEffect(() => {
    return () => {
      if (feedTimerRef.current) clearTimeout(feedTimerRef.current)
      if (playTimerRef.current) clearTimeout(playTimerRef.current)
      if (feedIntervalRef.current) clearInterval(feedIntervalRef.current)
      if (playIntervalRef.current) clearInterval(playIntervalRef.current)
    }
  }, [])

  const startCooldown = useCallback((
    type: 'feed' | 'play',
    setCooldown: (v: boolean) => void,
    setCooldownLeft: (v: number) => void,
    timerRef: React.MutableRefObject<ReturnType<typeof setTimeout> | null>,
    intervalRef: React.MutableRefObject<ReturnType<typeof setInterval> | null>,
    cooldownStartRef: React.MutableRefObject<number>,
  ) => {
    setCooldown(true)
    cooldownStartRef.current = Date.now()
    setCooldownLeft(COOLDOWN_MS)

    intervalRef.current = setInterval(() => {
      const elapsed = Date.now() - cooldownStartRef.current
      const remaining = Math.max(0, COOLDOWN_MS - elapsed)
      setCooldownLeft(remaining)
      if (remaining <= 0 && intervalRef.current) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
      }
    }, 50)

    timerRef.current = setTimeout(() => {
      setCooldown(false)
      setCooldownLeft(0)
      timerRef.current = null
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
      }
    }, COOLDOWN_MS)
  }, [])

  const handleFeedSelect = (foodType: FoodType) => {
    if (feedCooldown) return
    closeAllMenus()
    feed(foodType)
    onAction(FOOD_ACTION_MOOD_MAP[foodType])
    playChewSound()
    startCooldown('feed', setFeedCooldown, setFeedCooldownLeft, feedTimerRef, feedIntervalRef, feedCooldownStartRef)
  }

  const handlePlaySelect = (playType: PlayType) => {
    if (playCooldown) return
    closeAllMenus()
    play(playType)
    onAction(PLAY_ACTION_MOOD_MAP[playType])
    if (playType === 'wand') {
      playTeaserSound()
    } else {
      playBellSound()
    }
    startCooldown('play', setPlayCooldown, setPlayCooldownLeft, playTimerRef, playIntervalRef, playCooldownStartRef)
  }

  const toggleFoodMenu = () => {
    if (feedCooldown) return
    setShowPlayMenu(false)
    setShowFoodMenu((prev) => !prev)
  }

  const togglePlayMenu = () => {
    if (playCooldown) return
    setShowFoodMenu(false)
    setShowPlayMenu((prev) => !prev)
  }

  const feedCooldownPercent = feedCooldown ? (feedCooldownLeft / COOLDOWN_MS) * 100 : 0
  const playCooldownPercent = playCooldown ? (playCooldownLeft / COOLDOWN_MS) * 100 : 0
  const feedCooldownSec = Math.ceil(feedCooldownLeft / 1000)
  const playCooldownSec = Math.ceil(playCooldownLeft / 1000)

  return (
    <div className="w-full space-y-2">
      <div className="flex gap-4 w-full">
        <div className="flex-1 relative">
          <button
            onClick={toggleFoodMenu}
            disabled={feedCooldown}
            className={`w-full flex items-center justify-center gap-2 py-4 px-6 rounded-2xl text-white font-bold text-lg transition-all duration-200 shadow-lg relative overflow-hidden
              bg-gradient-to-b from-orange-400 to-orange-500
              ${feedCooldown
                ? 'opacity-70 cursor-not-allowed from-gray-400 to-gray-500'
                : 'hover:from-orange-300 hover:to-orange-400 hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-md'
              }`}
          >
            {feedCooldown && (
              <div
                className="absolute inset-0 bg-black/20 transition-all duration-75"
                style={{ width: `${feedCooldownPercent}%` }}
              />
            )}
            <Cookie className="w-6 h-6 relative z-10" />
            <span className="relative z-10">
              {feedCooldown ? `${feedCooldownSec}s` : '喂食'}
            </span>
            {!feedCooldown && (
              <ChevronDown className={`w-4 h-4 relative z-10 transition-transform duration-200 ${showFoodMenu ? 'rotate-180' : ''}`} />
            )}
          </button>

          {showFoodMenu && !feedCooldown && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl shadow-xl border border-orange-100 overflow-hidden z-20 animate-in slide-in-from-top-2 duration-200">
              {FOOD_OPTIONS.map((option) => (
                <button
                  key={option.type}
                  onClick={() => handleFeedSelect(option.type)}
                  className="w-full flex items-center gap-3 px-4 py-3 hover:bg-orange-50 transition-colors duration-150 border-b border-orange-50 last:border-b-0"
                >
                  <span className="text-xl">{option.emoji}</span>
                  <span className="font-medium text-gray-700">{option.label}</span>
                  <span className="ml-auto text-sm font-bold text-orange-500">+{option.amount}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex-1 relative">
          <button
            onClick={togglePlayMenu}
            disabled={playCooldown}
            className={`w-full flex items-center justify-center gap-2 py-4 px-6 rounded-2xl text-white font-bold text-lg transition-all duration-200 shadow-lg relative overflow-hidden
              bg-gradient-to-b from-green-400 to-green-500
              ${playCooldown
                ? 'opacity-70 cursor-not-allowed from-gray-400 to-gray-500'
                : 'hover:from-green-300 hover:to-green-400 hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-md'
              }`}
          >
            {playCooldown && (
              <div
                className="absolute inset-0 bg-black/20 transition-all duration-75"
                style={{ width: `${playCooldownPercent}%` }}
              />
            )}
            <Gamepad2 className="w-6 h-6 relative z-10" />
            <span className="relative z-10">
              {playCooldown ? `${playCooldownSec}s` : '玩耍'}
            </span>
            {!playCooldown && (
              <ChevronDown className={`w-4 h-4 relative z-10 transition-transform duration-200 ${showPlayMenu ? 'rotate-180' : ''}`} />
            )}
          </button>

          {showPlayMenu && !playCooldown && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl shadow-xl border border-green-100 overflow-hidden z-20 animate-in slide-in-from-top-2 duration-200">
              {PLAY_OPTIONS.map((option) => (
                <button
                  key={option.type}
                  onClick={() => handlePlaySelect(option.type)}
                  className="w-full flex items-center gap-3 px-4 py-3 hover:bg-green-50 transition-colors duration-150 border-b border-green-50 last:border-b-0"
                >
                  <span className="text-xl">{option.emoji}</span>
                  <span className="font-medium text-gray-700">{option.label}</span>
                  <span className="ml-auto text-sm font-bold text-green-500">+{option.amount}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
