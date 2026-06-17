import { useState, useEffect, useCallback, useRef } from 'react'
import { usePetStore } from '@/store/usePetStore'
import { PET_TYPE_INFO } from '@/utils/storage'

interface CatchFoodGameProps {
  isOpen: boolean
  onClose: () => void
}

interface FoodItem {
  id: number
  emoji: string
  x: number
  y: number
  speed: number
  isGood: boolean
}

const GOOD_FOODS = ['🍎', '🍕', '🍔', '🍩', '🧁', '🍰', '🍇', '🍓', '🥕', '🍗']
const BAD_FOODS = ['💣', '🧨']

const GAME_DURATION = 30
const GAME_WIDTH = 320
const GAME_HEIGHT = 400
const PET_SIZE = 50
const FOOD_SIZE = 36

export function CatchFoodGame({ isOpen, onClose }: CatchFoodGameProps) {
  const currentPet = usePetStore((s) => s.pets.find(p => p.id === s.currentPetId) || s.pets[0])
  const gameReward = usePetStore((s) => s.gameReward)
  const petEmoji = PET_TYPE_INFO[currentPet.petType].emoji

  const [gameState, setGameState] = useState<'ready' | 'playing' | 'ended'>('ready')
  const [score, setScore] = useState(0)
  const [petX, setPetX] = useState(GAME_WIDTH / 2 - PET_SIZE / 2)
  const [foods, setFoods] = useState<FoodItem[]>([])
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION)
  const [showResult, setShowResult] = useState(false)

  const foodIdRef = useRef(0)
  const petXRef = useRef(petX)
  const keysRef = useRef<Set<string>>(new Set())
  const animFrameRef = useRef<number>(0)
  const lastTimeRef = useRef(0)
  const spawnTimerRef = useRef(0)
  const timerRef = useRef<number | null>(null)
  const gameKeyRef = useRef(0)

  const clearPendingTimers = useCallback(() => {
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current)
      animFrameRef.current = 0
    }
    if (timerRef.current !== null) {
      clearInterval(timerRef.current)
      timerRef.current = null
    }
    lastTimeRef.current = 0
  }, [])

  useEffect(() => {
    petXRef.current = petX
  }, [petX])

  const resetGame = useCallback(() => {
    clearPendingTimers()
    gameKeyRef.current += 1
    setScore(0)
    setPetX(GAME_WIDTH / 2 - PET_SIZE / 2)
    setFoods([])
    setTimeLeft(GAME_DURATION)
    foodIdRef.current = 0
    spawnTimerRef.current = 0
    keysRef.current.clear()
    setShowResult(false)
  }, [clearPendingTimers])

  const startGame = useCallback(() => {
    resetGame()
    setGameState('playing')
  }, [resetGame])

  const endGame = useCallback(() => {
    setGameState('ended')
    setShowResult(true)
  }, [])

  const handleReward = useCallback(() => {
    const reward = Math.min(25, Math.max(5, score * 2))
    gameReward('hunger', reward)
    setShowResult(false)
    onClose()
  }, [score, gameReward, onClose])

  useEffect(() => {
    if (gameState !== 'playing') return

    const currentGameKey = gameKeyRef.current
    const gameLoop = (timestamp: number) => {
      if (gameKeyRef.current !== currentGameKey) return
      if (!lastTimeRef.current) lastTimeRef.current = timestamp
      const dt = Math.min((timestamp - lastTimeRef.current) / 1000, 0.05)
      lastTimeRef.current = timestamp

      const moveSpeed = 200
      if (keysRef.current.has('ArrowLeft') || keysRef.current.has('a')) {
        setPetX(prev => Math.max(0, prev - moveSpeed * dt))
      }
      if (keysRef.current.has('ArrowRight') || keysRef.current.has('d')) {
        setPetX(prev => Math.min(GAME_WIDTH - PET_SIZE, prev + moveSpeed * dt))
      }

      spawnTimerRef.current += dt
      if (spawnTimerRef.current >= 0.7) {
        spawnTimerRef.current = 0
        const isGood = Math.random() > 0.15
        const emoji = isGood
          ? GOOD_FOODS[Math.floor(Math.random() * GOOD_FOODS.length)]
          : BAD_FOODS[Math.floor(Math.random() * BAD_FOODS.length)]
        const newFood: FoodItem = {
          id: foodIdRef.current++,
          emoji,
          x: Math.random() * (GAME_WIDTH - FOOD_SIZE),
          y: -FOOD_SIZE,
          speed: 100 + Math.random() * 80,
          isGood,
        }
        setFoods(prev => [...prev, newFood])
      }

      setFoods(prev => {
        const currentPetX = petXRef.current
        return prev
          .map(food => ({ ...food, y: food.y + food.speed * dt }))
          .filter(food => {
            if (food.y > GAME_HEIGHT) return false
            if (
              food.y + FOOD_SIZE >= GAME_HEIGHT - PET_SIZE &&
              food.y <= GAME_HEIGHT &&
              food.x + FOOD_SIZE > currentPetX &&
              food.x < currentPetX + PET_SIZE
            ) {
              if (food.isGood) {
                setScore(s => s + 1)
              } else {
                setScore(s => Math.max(0, s - 1))
              }
              return false
            }
            return true
          })
      })

      animFrameRef.current = requestAnimationFrame(gameLoop)
    }

    animFrameRef.current = requestAnimationFrame(gameLoop)
    return () => {
      cancelAnimationFrame(animFrameRef.current)
      lastTimeRef.current = 0
    }
  }, [gameState])

  useEffect(() => {
    if (gameState !== 'playing') return

    const currentGameKey = gameKeyRef.current
    timerRef.current = window.setInterval(() => {
      if (gameKeyRef.current !== currentGameKey) return
      setTimeLeft(prev => {
        if (prev <= 1) {
          endGame()
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => {
      if (timerRef.current !== null) {
        clearInterval(timerRef.current)
        timerRef.current = null
      }
    }
  }, [gameState, endGame])

  useEffect(() => {
    if (!isOpen) {
      setGameState('ready')
      resetGame()
    }
  }, [isOpen, resetGame])

  useEffect(() => {
    return () => {
      clearPendingTimers()
    }
  }, [clearPendingTimers])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'a' || e.key === 'd') {
        e.preventDefault()
        keysRef.current.add(e.key)
      }
    }
    const handleKeyUp = (e: KeyboardEvent) => {
      keysRef.current.delete(e.key)
    }
    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keyup', handleKeyUp)
    }
  }, [])

  if (!isOpen) return null

  const handleTouchLeft = () => {
    if (gameState !== 'playing') return
    setPetX(prev => Math.max(0, prev - 40))
  }

  const handleTouchRight = () => {
    if (gameState !== 'playing') return
    setPetX(prev => Math.min(GAME_WIDTH - PET_SIZE, prev + 40))
  }

  const reward = Math.min(25, Math.max(5, score * 2))

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
      <div className="w-full max-w-sm bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl border border-white/50 overflow-hidden">
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-gray-800">🍕 接食物</h2>
            {gameState === 'playing' && (
              <div className="flex items-center gap-3">
                <span className="text-sm font-medium text-orange-600">🍎 {score}</span>
                <span className={`text-sm font-bold ${timeLeft <= 5 ? 'text-red-500' : 'text-gray-600'}`}>
                  ⏱ {timeLeft}s
                </span>
              </div>
            )}
          </div>

          <div
            className="relative mx-auto bg-gradient-to-b from-sky-100 to-sky-50 rounded-2xl overflow-hidden border-2 border-sky-200"
            style={{ width: GAME_WIDTH, height: GAME_HEIGHT }}
          >
            {gameState === 'ready' && (
              <div className="absolute inset-0 flex flex-col items-center justify-center z-10 bg-sky-100/90">
                <div className="text-6xl mb-4">🍕</div>
                <h3 className="text-lg font-bold text-gray-800 mb-2">接食物</h3>
                <p className="text-sm text-gray-500 text-center px-6 mb-1">
                  用 ← → 或 A D 键移动宠物
                </p>
                <p className="text-sm text-gray-500 text-center px-6 mb-4">
                  接住食物得分，躲避炸弹！
                </p>
                <p className="text-xs text-orange-500 mb-4">得分越多，饱食度奖励越高</p>
                <button
                  onClick={startGame}
                  className="px-8 py-3 rounded-xl font-bold text-white bg-gradient-to-b from-orange-400 to-orange-500 hover:from-orange-300 hover:to-orange-400 shadow-lg transition-all"
                >
                  开始游戏
                </button>
              </div>
            )}

            {gameState === 'playing' && foods.map(food => (
              <div
                key={food.id}
                className="absolute select-none transition-none"
                style={{
                  left: food.x,
                  top: food.y,
                  width: FOOD_SIZE,
                  height: FOOD_SIZE,
                  fontSize: '28px',
                  lineHeight: '36px',
                  textAlign: 'center',
                }}
              >
                {food.emoji}
              </div>
            ))}

            {gameState === 'playing' && (
              <div
                className="absolute select-none"
                style={{
                  left: petX,
                  bottom: 8,
                  width: PET_SIZE,
                  height: PET_SIZE,
                  fontSize: '36px',
                  lineHeight: '50px',
                  textAlign: 'center',
                }}
              >
                {petEmoji}
              </div>
            )}

            {gameState === 'playing' && (
              <div className="absolute bottom-0 left-0 right-0 h-2 bg-gradient-to-t from-green-200/60 to-transparent" />
            )}
          </div>

          {gameState === 'playing' && (
            <div className="flex justify-center gap-4 mt-4">
              <button
                onTouchStart={handleTouchLeft}
                onMouseDown={handleTouchLeft}
                className="w-20 h-14 rounded-xl bg-white shadow-md border border-gray-200 text-2xl font-bold text-gray-600 active:bg-gray-100 active:scale-95 transition-all select-none"
              >
                ←
              </button>
              <button
                onTouchStart={handleTouchRight}
                onMouseDown={handleTouchRight}
                className="w-20 h-14 rounded-xl bg-white shadow-md border border-gray-200 text-2xl font-bold text-gray-600 active:bg-gray-100 active:scale-95 transition-all select-none"
              >
                →
              </button>
            </div>
          )}
        </div>

        {showResult && (
          <div className="px-6 pb-6">
            <div className="bg-gradient-to-r from-orange-50 to-amber-50 rounded-2xl p-5 text-center border border-orange-100">
              <div className="text-4xl mb-2">🎉</div>
              <p className="text-lg font-bold text-gray-800 mb-1">得分: {score}</p>
              <p className="text-sm text-orange-600 font-medium mb-4">
                饱食度 +{reward}
              </p>
              <div className="flex gap-3">
                <button
                  onClick={handleReward}
                  className="flex-1 py-3 px-4 rounded-xl font-bold text-white bg-gradient-to-b from-orange-400 to-orange-500 hover:from-orange-300 hover:to-orange-400 shadow-lg transition-all"
                >
                  领取奖励
                </button>
                <button
                  onClick={() => { resetGame(); startGame() }}
                  className="flex-1 py-3 px-4 rounded-xl font-bold text-gray-600 bg-gray-100 hover:bg-gray-200 transition-all"
                >
                  再玩一次
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="px-6 pb-4">
          <button
            onClick={onClose}
            className="w-full py-2 text-sm text-gray-400 hover:text-gray-600 transition-colors"
          >
            关闭
          </button>
        </div>
      </div>
    </div>
  )
}
