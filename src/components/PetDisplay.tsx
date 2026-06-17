import { usePetStore } from '@/store/usePetStore'
import { STAGE_THRESHOLDS, PET_TYPE_INFO, type EvolutionStage, type PetType } from '@/utils/storage'

type PetMood = 'happy' | 'normal' | 'hungry' | 'sad' | 'weak' | 'eating' | 'playing'

interface PetDisplayProps {
  actionMood?: 'eating' | 'playing' | null
}

const CAT_EMOJI_MAP: Record<EvolutionStage, Record<PetMood, string>> = {
  0: { happy: '🥚', normal: '🥚', hungry: '🥚', sad: '🥚', weak: '🥚', eating: '🥚', playing: '🥚' },
  1: { happy: '😺', hungry: '😿', sad: '😾', weak: '🙀', eating: '😻', playing: '😺', normal: '🐱' },
  2: { happy: '😸', hungry: '😿', sad: '😾', weak: '🙀', eating: '😻', playing: '😺', normal: '🐱' },
  3: { happy: '🦁', hungry: '😿', sad: '😾', weak: '🙀', eating: '😻', playing: '🐯', normal: '🐅' },
}

const DOG_EMOJI_MAP: Record<EvolutionStage, Record<PetMood, string>> = {
  0: { happy: '🥚', normal: '🥚', hungry: '🥚', sad: '🥚', weak: '🥚', eating: '🥚', playing: '🥚' },
  1: { happy: '🐶', hungry: '🐕‍🦺', sad: '🐕', weak: '🐩', eating: '🦴', playing: '🐶', normal: '🐕' },
  2: { happy: '🐕', hungry: '🐕‍🦺', sad: '🐩', weak: '🦮', eating: '🦴', playing: '🐶', normal: '🐕' },
  3: { happy: '🐺', hungry: '🐕‍🦺', sad: '🐩', weak: '🦮', eating: '🦴', playing: '🐕', normal: '🐕' },
}

const RABBIT_EMOJI_MAP: Record<EvolutionStage, Record<PetMood, string>> = {
  0: { happy: '🥚', normal: '🥚', hungry: '🥚', sad: '🥚', weak: '🥚', eating: '🥚', playing: '🥚' },
  1: { happy: '🐰', hungry: '🐇', sad: '🐰', weak: '🐇', eating: '🥕', playing: '🐰', normal: '🐇' },
  2: { happy: '🐰', hungry: '🐇', sad: '🐰', weak: '🐇', eating: '🥕', playing: '🐰', normal: '🐇' },
  3: { happy: '🐰', hungry: '🐇', sad: '🐰', weak: '🐇', eating: '🥕', playing: '🐰', normal: '🐇' },
}

const PET_EMOJI_MAP: Record<PetType, Record<EvolutionStage, Record<PetMood, string>>> = {
  cat: CAT_EMOJI_MAP,
  dog: DOG_EMOJI_MAP,
  rabbit: RABBIT_EMOJI_MAP,
}

const STAGE_SIZE_MAP: Record<EvolutionStage, string> = {
  0: 'text-6xl md:text-7xl',
  1: 'text-7xl md:text-8xl',
  2: 'text-8xl md:text-9xl',
  3: 'text-9xl md:text-[10rem]',
}

function getMood(hunger: number, happiness: number): PetMood {
  if (hunger >= 70 && happiness >= 70) return 'happy'
  if (hunger < 30 && happiness < 30) return 'weak'
  if (hunger < 30) return 'hungry'
  if (happiness < 30) return 'sad'
  return 'normal'
}

function getMoodText(mood: PetMood, petType: PetType): string {
  const typeInfo = PET_TYPE_INFO[petType]
  switch (mood) {
    case 'happy':
      return '开心~'
    case 'hungry':
      return '好饿...'
    case 'sad':
      return '好无聊...'
    case 'weak':
      return '没力气了...'
    case 'eating':
      return '好吃！'
    case 'playing':
      return '好玩！'
    default:
      return petType === 'cat' ? '喵~' : petType === 'dog' ? '汪~' : '蹦~'
  }
}

export function PetDisplay({ actionMood }: PetDisplayProps) {
  const currentPet = usePetStore((s) => s.pets.find(p => p.id === s.currentPetId) || s.pets[0])
  const { hunger, happiness, petName, totalFeedCount, totalPlayCount, petType } = currentPet
  const totalActionCount = totalFeedCount + totalPlayCount

  let stage: EvolutionStage = 0
  for (const t of STAGE_THRESHOLDS) {
    if (totalActionCount >= t.requiredCount) stage = t.stage
  }

  const baseMood = getMood(hunger, happiness)
  const currentMood = actionMood || baseMood
  const emoji = PET_EMOJI_MAP[petType][stage][currentMood]
  const moodText = getMoodText(currentMood, petType)
  const stageInfo = STAGE_THRESHOLDS[stage]
  const sizeClass = STAGE_SIZE_MAP[stage]
  const nextStage = STAGE_THRESHOLDS.find((t) => t.stage === stage + 1)
  const progressText = nextStage
    ? `距下一阶段还需 ${nextStage.requiredCount - totalActionCount} 次互动`
    : '已达最终形态！'

  return (
    <div className="flex flex-col items-center">
      <div className="relative mb-4">
        <div className="absolute inset-0 bg-gradient-radial from-peach-200/40 to-transparent rounded-full blur-3xl scale-150" />
        <div className="relative pet-breathe">
          <span className={`${sizeClass} select-none block transition-all duration-700`}>
            {emoji}
          </span>
        </div>
      </div>
      <div className="flex items-center gap-2 mb-1">
        <h2 className="text-2xl font-bold text-gray-800">{petName}</h2>
        <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-gradient-to-r from-amber-100 to-orange-100 text-orange-600 border border-orange-200">
          {stageInfo.name}
        </span>
      </div>
      <p className="text-gray-500 text-sm">{moodText}</p>
      <p className="text-gray-400 text-xs mt-1">{progressText}</p>
    </div>
  )
}
