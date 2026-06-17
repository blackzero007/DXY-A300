import { useState, useEffect, useCallback, useRef } from 'react'
import { usePetStore } from '@/store/usePetStore'

interface MemoryCardGameProps {
  isOpen: boolean
  onClose: () => void
}

interface Card {
  id: number
  emoji: string
  isFlipped: boolean
  isMatched: boolean
}

const CARD_EMOJIS = ['🐶', '🐱', '🐰', '🐼', '🦊', '🐸', '🐷', '🐮']
const GRID_SIZE = 16
const COLS = 4

function shuffleArray<T>(arr: T[]): T[] {
  const shuffled = [...arr]
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
  }
  return shuffled
}

function createCards(): Card[] {
  const selected = CARD_EMOJIS.slice(0, GRID_SIZE / 2)
  const pairs = [...selected, ...selected]
  const shuffled = shuffleArray(pairs)
  return shuffled.map((emoji, index) => ({
    id: index,
    emoji,
    isFlipped: false,
    isMatched: false,
  }))
}

export function MemoryCardGame({ isOpen, onClose }: MemoryCardGameProps) {
  const gameReward = usePetStore((s) => s.gameReward)

  const [gameState, setGameState] = useState<'ready' | 'playing' | 'ended'>('ready')
  const [cards, setCards] = useState<Card[]>([])
  const [flippedIds, setFlippedIds] = useState<number[]>([])
  const [attempts, setAttempts] = useState(0)
  const [matchedPairs, setMatchedPairs] = useState(0)
  const [isChecking, setIsChecking] = useState(false)
  const [showResult, setShowResult] = useState(false)

  const timeoutRef = useRef<number | null>(null)
  const gameKeyRef = useRef(0)

  const clearPendingTimeout = useCallback(() => {
    if (timeoutRef.current !== null) {
      clearTimeout(timeoutRef.current)
      timeoutRef.current = null
    }
  }, [])

  const totalPairs = GRID_SIZE / 2

  const resetGame = useCallback(() => {
    clearPendingTimeout()
    gameKeyRef.current += 1
    setCards(createCards())
    setFlippedIds([])
    setAttempts(0)
    setMatchedPairs(0)
    setIsChecking(false)
    setShowResult(false)
  }, [clearPendingTimeout])

  const startGame = useCallback(() => {
    resetGame()
    setGameState('playing')
  }, [resetGame])

  const handleReward = useCallback(() => {
    const efficiency = matchedPairs / Math.max(attempts, 1)
    const reward = Math.min(25, Math.max(5, Math.round(efficiency * 25)))
    gameReward('happiness', reward)
    setShowResult(false)
    onClose()
  }, [matchedPairs, attempts, gameReward, onClose])

  useEffect(() => {
    if (!isOpen) {
      setGameState('ready')
      resetGame()
    }
  }, [isOpen, resetGame])

  useEffect(() => {
    return () => {
      clearPendingTimeout()
    }
  }, [clearPendingTimeout])

  useEffect(() => {
    if (flippedIds.length !== 2 || isChecking) return

    setIsChecking(true)
    const [first, second] = flippedIds
    const firstCard = cards.find(c => c.id === first)
    const secondCard = cards.find(c => c.id === second)

    if (!firstCard || !secondCard) {
      setIsChecking(false)
      setFlippedIds([])
      return
    }

    setAttempts(a => a + 1)
    const currentGameKey = gameKeyRef.current

    if (firstCard.emoji === secondCard.emoji) {
      timeoutRef.current = window.setTimeout(() => {
        if (gameKeyRef.current !== currentGameKey) return
        setCards(prev =>
          prev.map(c =>
            c.id === first || c.id === second
              ? { ...c, isMatched: true }
              : c
          )
        )
        setMatchedPairs(p => p + 1)
        setFlippedIds([])
        setIsChecking(false)
        timeoutRef.current = null
      }, 400)
    } else {
      timeoutRef.current = window.setTimeout(() => {
        if (gameKeyRef.current !== currentGameKey) return
        setCards(prev =>
          prev.map(c =>
            c.id === first || c.id === second
              ? { ...c, isFlipped: false }
              : c
          )
        )
        setFlippedIds([])
        setIsChecking(false)
        timeoutRef.current = null
      }, 800)
    }
  }, [flippedIds, cards, isChecking])

  useEffect(() => {
    if (matchedPairs === totalPairs && gameState === 'playing') {
      setGameState('ended')
      setShowResult(true)
    }
  }, [matchedPairs, totalPairs, gameState])

  const handleCardClick = (id: number) => {
    if (gameState !== 'playing') return
    if (isChecking) return
    if (flippedIds.length >= 2) return

    const card = cards.find(c => c.id === id)
    if (!card || card.isFlipped || card.isMatched) return

    setCards(prev =>
      prev.map(c => (c.id === id ? { ...c, isFlipped: true } : c))
    )
    setFlippedIds(prev => [...prev, id])
  }

  if (!isOpen) return null

  const efficiency = matchedPairs / Math.max(attempts, 1)
  const reward = Math.min(25, Math.max(5, Math.round(efficiency * 25)))

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
      <div className="w-full max-w-sm bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl border border-white/50 overflow-hidden">
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-gray-800">🃏 记忆翻牌</h2>
            {gameState === 'playing' && (
              <div className="flex items-center gap-3">
                <span className="text-sm font-medium text-purple-600">
                  ✅ {matchedPairs}/{totalPairs}
                </span>
                <span className="text-sm font-medium text-gray-500">
                  🔄 {attempts}次
                </span>
              </div>
            )}
          </div>

          {gameState === 'ready' && (
            <div className="flex flex-col items-center justify-center py-8">
              <div className="text-6xl mb-4">🃏</div>
              <h3 className="text-lg font-bold text-gray-800 mb-2">记忆翻牌</h3>
              <p className="text-sm text-gray-500 text-center px-6 mb-1">
                翻开两张牌，找到相同的图案
              </p>
              <p className="text-sm text-gray-500 text-center px-6 mb-4">
                用最少的次数翻出所有配对！
              </p>
              <p className="text-xs text-purple-500 mb-4">效率越高，快乐度奖励越高</p>
              <button
                onClick={startGame}
                className="px-8 py-3 rounded-xl font-bold text-white bg-gradient-to-b from-purple-400 to-purple-500 hover:from-purple-300 hover:to-purple-400 shadow-lg transition-all"
              >
                开始游戏
              </button>
            </div>
          )}

          {gameState !== 'ready' && (
            <div
              className="grid gap-2 mx-auto"
              style={{
                gridTemplateColumns: `repeat(${COLS}, 1fr)`,
                maxWidth: COLS * 72,
              }}
            >
              {cards.map(card => {
                const isRevealed = card.isFlipped || card.isMatched
                return (
                  <button
                    key={card.id}
                    onClick={() => handleCardClick(card.id)}
                    disabled={isRevealed || isChecking}
                    className={`
                      aspect-square rounded-xl text-3xl flex items-center justify-center
                      transition-all duration-300 select-none
                      ${card.isMatched
                        ? 'bg-green-100 border-2 border-green-300 scale-95 opacity-80'
                        : isRevealed
                          ? 'bg-purple-50 border-2 border-purple-300 scale-105'
                          : 'bg-gradient-to-br from-purple-400 to-purple-500 border-2 border-purple-300 hover:from-purple-300 hover:to-purple-400 hover:scale-105 active:scale-95 cursor-pointer shadow-md'
                      }
                    `}
                  >
                    {isRevealed ? (
                      <span className="transition-transform duration-300">{card.emoji}</span>
                    ) : (
                      <span className="text-white text-2xl font-bold">?</span>
                    )}
                  </button>
                )
              })}
            </div>
          )}
        </div>

        {showResult && (
          <div className="px-6 pb-6">
            <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-2xl p-5 text-center border border-purple-100">
              <div className="text-4xl mb-2">🎉</div>
              <p className="text-lg font-bold text-gray-800 mb-1">
                {attempts} 次翻牌完成！
              </p>
              <p className="text-sm text-purple-600 font-medium mb-4">
                快乐度 +{reward}
              </p>
              <div className="flex gap-3">
                <button
                  onClick={handleReward}
                  className="flex-1 py-3 px-4 rounded-xl font-bold text-white bg-gradient-to-b from-purple-400 to-purple-500 hover:from-purple-300 hover:to-purple-400 shadow-lg transition-all"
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
