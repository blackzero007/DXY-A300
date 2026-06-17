import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams, useLocation } from 'react-router-dom'
import { ArrowLeft, Users, Eye, Share2 } from 'lucide-react'
import { parseFriendCode, type SharePetData } from '@/utils/share'
import { PET_TYPE_INFO, STAGE_THRESHOLDS, type EvolutionStage, type PetType } from '@/utils/storage'
import { FriendCodeModal } from '@/components/FriendCodeModal'
import { ShareModal } from '@/components/ShareModal'
import { usePetStore } from '@/store/usePetStore'

type PetMood = 'happy' | 'normal' | 'hungry' | 'sad'

const CAT_EMOJI_MAP: Record<EvolutionStage, Record<PetMood, string>> = {
  0: { happy: '🥚', normal: '🥚', hungry: '🥚', sad: '🥚' },
  1: { happy: '😺', normal: '🐱', hungry: '😿', sad: '😾' },
  2: { happy: '😸', normal: '🐱', hungry: '😿', sad: '😾' },
  3: { happy: '🦁', normal: '🐅', hungry: '😿', sad: '😾' },
}

const DOG_EMOJI_MAP: Record<EvolutionStage, Record<PetMood, string>> = {
  0: { happy: '🥚', normal: '🥚', hungry: '🥚', sad: '🥚' },
  1: { happy: '🐶', normal: '🐕', hungry: '🐕‍🦺', sad: '🐩' },
  2: { happy: '🐕', normal: '🐕', hungry: '🐕‍🦺', sad: '🐩' },
  3: { happy: '🐺', normal: '🐕', hungry: '🐕‍🦺', sad: '🐩' },
}

const RABBIT_EMOJI_MAP: Record<EvolutionStage, Record<PetMood, string>> = {
  0: { happy: '🥚', normal: '🥚', hungry: '🥚', sad: '🥚' },
  1: { happy: '🐰', normal: '🐇', hungry: '🐇', sad: '🐰' },
  2: { happy: '🐰', normal: '🐇', hungry: '🐇', sad: '🐰' },
  3: { happy: '🐰', normal: '🐇', hungry: '🐇', sad: '🐰' },
}

const PET_EMOJI_MAP: Record<PetType, Record<EvolutionStage, Record<PetMood, string>>> = {
  cat: CAT_EMOJI_MAP,
  dog: DOG_EMOJI_MAP,
  rabbit: RABBIT_EMOJI_MAP,
}

const STAGE_SIZE_MAP: Record<EvolutionStage, string> = {
  0: 'text-6xl',
  1: 'text-7xl',
  2: 'text-8xl',
  3: 'text-9xl',
}

function getMood(hunger: number, happiness: number): PetMood {
  if (hunger >= 70 && happiness >= 70) return 'happy'
  if (hunger < 30) return 'hungry'
  if (happiness < 30) return 'sad'
  return 'normal'
}

function getMoodText(mood: PetMood, petType: PetType): string {
  switch (mood) {
    case 'happy':
      return '心情超棒~'
    case 'hungry':
      return '肚子饿了...'
    case 'sad':
      return '有点无聊...'
    default:
      return petType === 'cat' ? '喵~' : petType === 'dog' ? '汪~' : '蹦~'
  }
}

function getStatusText(hunger: number, happiness: number): string {
  const avg = (hunger + happiness) / 2
  if (avg >= 80) return '状态极佳'
  if (avg >= 60) return '状态良好'
  if (avg >= 40) return '状态一般'
  return '需要关爱'
}

export default function FriendPet() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const location = useLocation()
  const [friendPet, setFriendPet] = useState<SharePetData | null>(null)
  const [showCodeModal, setShowCodeModal] = useState(false)
  const [showShareModal, setShowShareModal] = useState(false)
  const [error, setError] = useState('')
  const currentPet = usePetStore((s) => s.pets.find(p => p.id === s.currentPetId) || s.pets[0])

  useEffect(() => {
    const statePet = (location.state as { petData?: SharePetData })?.petData
    if (statePet) {
      setFriendPet(statePet)
      return
    }

    const friendCode = searchParams.get('code') || searchParams.get('friend')
    if (friendCode) {
      const data = parseFriendCode(decodeURIComponent(friendCode))
      if (data) {
        setFriendPet(data)
      } else {
        setError('好友码无效或已过期')
      }
    }
  }, [searchParams, location.state])

  const handleViewPet = (data: SharePetData) => {
    setFriendPet(data)
    setShowCodeModal(false)
    setError('')
  }

  const mood = friendPet ? getMood(friendPet.hunger, friendPet.happiness) : 'normal'
  const emoji = friendPet ? PET_EMOJI_MAP[friendPet.petType][friendPet.stage][mood] : '🐾'
  const moodText = friendPet ? getMoodText(mood, friendPet.petType) : ''
  const statusText = friendPet ? getStatusText(friendPet.hunger, friendPet.happiness) : ''
  const petInfo = friendPet ? PET_TYPE_INFO[friendPet.petType] : null
  const stageInfo = friendPet ? STAGE_THRESHOLDS[friendPet.stage] : null
  const sizeClass = friendPet ? STAGE_SIZE_MAP[friendPet.stage] : 'text-7xl'

  const totalActionCount = friendPet
    ? friendPet.totalFeedCount + friendPet.totalPlayCount
    : 0
  const nextStage = friendPet
    ? STAGE_THRESHOLDS.find((t) => t.stage === friendPet.stage + 1)
    : null
  const progressText = nextStage
    ? `距下一阶段还需 ${nextStage.requiredCount - totalActionCount} 次互动`
    : '已达最终形态！'

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4 bg-gradient-to-br from-purple-50 via-pink-50 to-peach-50">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-purple-200/30 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-pink-200/30 rounded-full blur-3xl" />
      </div>

      <div className="relative w-full max-w-md">
        <div className="absolute -top-2 left-0 z-10 flex gap-2">
          <button
            onClick={() => navigate('/')}
            className="p-3 rounded-2xl bg-white/80 backdrop-blur-sm shadow-lg border border-white/50 text-gray-600 hover:text-gray-800 hover:bg-white transition-all"
            title="返回首页"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
        </div>

        <div className="absolute -top-2 right-0 z-10 flex gap-2">
          <button
            onClick={() => setShowCodeModal(true)}
            className="p-3 rounded-2xl bg-white/80 backdrop-blur-sm shadow-lg border border-white/50 text-purple-500 hover:text-purple-600 hover:bg-white transition-all"
            title="输入好友码"
          >
            <Users className="w-5 h-5" />
          </button>
        </div>

        {friendPet ? (
          <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-2xl p-8 border border-white/50">
            <div className="flex items-center justify-center gap-2 mb-6">
              <Eye className="w-5 h-5 text-purple-400" />
              <span className="text-sm text-purple-500 font-medium">只读模式</span>
            </div>

            <div className="flex flex-col items-center mb-8">
              <div className="relative mb-4">
                <div className="absolute inset-0 bg-gradient-radial from-purple-200/40 to-transparent rounded-full blur-3xl scale-150" />
                <div className="relative">
                  <span className={`${sizeClass} select-none block`}>
                    {emoji}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2 mb-1">
                <h2 className="text-2xl font-bold text-gray-800">{friendPet.petName}</h2>
                <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-gradient-to-r from-amber-100 to-orange-100 text-orange-600 border border-orange-200">
                  {stageInfo?.name}
                </span>
              </div>
              <p className="text-gray-500 text-sm">{moodText}</p>
              <p className="text-gray-400 text-xs mt-1">{progressText}</p>
            </div>

            <div className="mb-6">
              <p className="text-center text-lg font-bold text-gray-700 mb-4">
                {statusText}
              </p>

              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-600">🍖 饱食度</span>
                    <span className="font-medium text-orange-500">{friendPet.hunger}%</span>
                  </div>
                  <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-orange-400 to-orange-500 rounded-full transition-all duration-500"
                      style={{ width: `${friendPet.hunger}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-600">💖 快乐度</span>
                    <span className="font-medium text-green-500">{friendPet.happiness}%</span>
                  </div>
                  <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-green-400 to-green-500 rounded-full transition-all duration-500"
                      style={{ width: `${friendPet.happiness}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4 mb-6">
              <div className="text-center p-3 bg-orange-50 rounded-2xl">
                <p className="text-xs text-orange-500 mb-1">喂食次数</p>
                <p className="text-xl font-bold text-orange-600">{friendPet.totalFeedCount}</p>
              </div>
              <div className="text-center p-3 bg-green-50 rounded-2xl">
                <p className="text-xs text-green-500 mb-1">玩耍次数</p>
                <p className="text-xl font-bold text-green-600">{friendPet.totalPlayCount}</p>
              </div>
              <div className="text-center p-3 bg-purple-50 rounded-2xl">
                <p className="text-xs text-purple-500 mb-1">宠物类型</p>
                <p className="text-xl font-bold text-purple-600">{petInfo?.name}</p>
              </div>
            </div>

            <div className="bg-purple-50 rounded-2xl p-4 mb-6 border border-purple-100">
              <p className="text-center text-sm text-purple-600">
                这是好友的宠物，你只能查看不能互动哦~
              </p>
            </div>

            <button
              onClick={() => setShowShareModal(true)}
              className="w-full flex items-center justify-center gap-2 py-3 px-6 rounded-xl font-bold text-white bg-gradient-to-b from-purple-400 to-purple-500 hover:from-purple-300 hover:to-purple-400 shadow-lg hover:shadow-xl transition-all duration-200"
            >
              <Share2 className="w-5 h-5" />
              <span>也分享我的宠物</span>
            </button>
          </div>
        ) : (
          <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-2xl p-8 border border-white/50">
            <div className="text-center py-8">
              <div className="w-20 h-20 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Users className="w-10 h-10 text-purple-400" />
              </div>
              <h2 className="text-xl font-bold text-gray-800 mb-2">查看好友宠物</h2>
              <p className="text-gray-500 text-sm mb-6">
                {error || '输入好友码或使用分享链接查看好友的宠物'}
              </p>
              <button
                onClick={() => setShowCodeModal(true)}
                className="px-6 py-3 rounded-xl font-bold text-white bg-gradient-to-b from-purple-400 to-purple-500 hover:from-purple-300 hover:to-purple-400 shadow-lg hover:shadow-xl transition-all duration-200"
              >
                输入好友码
              </button>
            </div>
          </div>
        )}
      </div>

      <FriendCodeModal
        isOpen={showCodeModal}
        onClose={() => setShowCodeModal(false)}
        onViewPet={handleViewPet}
      />

      <ShareModal
        isOpen={showShareModal}
        onClose={() => setShowShareModal(false)}
        pet={currentPet}
      />
    </div>
  )
}
