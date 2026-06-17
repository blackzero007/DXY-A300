import { useState, useEffect, useRef } from 'react'
import { usePetStore } from '@/store/usePetStore'
import {
  STAGE_THRESHOLDS,
  SKIN_COLOR_INFO,
  ACCESSORY_INFO,
  type EvolutionStage,
  type PetType,
  type SkinColor,
  type Accessory,
} from '@/utils/storage'

type PetMood = 'happy' | 'normal' | 'hungry' | 'sad' | 'weak' | 'eating' | 'playing' | 'excited' | 'bored' | 'sick' | 'sleepy' | 'eating-catfood' | 'eating-can' | 'eating-snack' | 'playing-ball' | 'playing-wand' | 'playing-walk'

export type ActionMood = 'eating' | 'eating-catfood' | 'eating-can' | 'eating-snack' | 'playing' | 'playing-ball' | 'playing-wand' | 'playing-walk'

interface PetDisplayProps {
  actionMood?: ActionMood | null
  previewSkinColor?: SkinColor
  previewAccessory?: Accessory
}

const CAT_EMOJI_MAP: Record<EvolutionStage, Record<PetMood, string>> = {
  0: { happy: '🥚', normal: '🥚', hungry: '🥚', sad: '🥚', weak: '🥚', eating: '🥚', playing: '🥚', excited: '🥚', bored: '🥚', sick: '🥚', sleepy: '🥚', 'eating-catfood': '🥚', 'eating-can': '🥚', 'eating-snack': '🥚', 'playing-ball': '🥚', 'playing-wand': '🥚', 'playing-walk': '🥚' },
  1: { happy: '😺', hungry: '😿', sad: '😾', weak: '🙀', eating: '😻', playing: '😺', normal: '🐱', excited: '😹', bored: '🙈', sick: '🤒', sleepy: '😴', 'eating-catfood': '😻', 'eating-can': '🤤', 'eating-snack': '😋', 'playing-ball': '😸', 'playing-wand': '😻', 'playing-walk': '😺' },
  2: { happy: '😸', hungry: '😿', sad: '😾', weak: '🙀', eating: '😻', playing: '😺', normal: '🐱', excited: '😹', bored: '🙈', sick: '🤒', sleepy: '😴', 'eating-catfood': '😻', 'eating-can': '🤤', 'eating-snack': '😋', 'playing-ball': '😸', 'playing-wand': '😻', 'playing-walk': '😺' },
  3: { happy: '🦁', hungry: '😿', sad: '😾', weak: '🙀', eating: '😻', playing: '🐯', normal: '🐅', excited: '🤩', bored: '😑', sick: '🤢', sleepy: '😪', 'eating-catfood': '😻', 'eating-can': '🤤', 'eating-snack': '😋', 'playing-ball': '🐯', 'playing-wand': '😻', 'playing-walk': '🦁' },
}

const DOG_EMOJI_MAP: Record<EvolutionStage, Record<PetMood, string>> = {
  0: { happy: '🥚', normal: '🥚', hungry: '🥚', sad: '🥚', weak: '🥚', eating: '🥚', playing: '🥚', excited: '🥚', bored: '🥚', sick: '🥚', sleepy: '🥚', 'eating-catfood': '🥚', 'eating-can': '🥚', 'eating-snack': '🥚', 'playing-ball': '🥚', 'playing-wand': '🥚', 'playing-walk': '🥚' },
  1: { happy: '🐶', hungry: '🐕‍🦺', sad: '🐕', weak: '🐩', eating: '🦴', playing: '🐶', normal: '🐕', excited: '🐕', bored: '😒', sick: '🤒', sleepy: '😴', 'eating-catfood': '🦴', 'eating-can': '🤤', 'eating-snack': '😋', 'playing-ball': '🐶', 'playing-wand': '🐕', 'playing-walk': '🐶' },
  2: { happy: '🐕', hungry: '🐕‍🦺', sad: '🐩', weak: '🦮', eating: '🦴', playing: '🐶', normal: '🐕', excited: '🐩', bored: '😒', sick: '🤒', sleepy: '😴', 'eating-catfood': '🦴', 'eating-can': '🤤', 'eating-snack': '😋', 'playing-ball': '🐕', 'playing-wand': '🐩', 'playing-walk': '🐕' },
  3: { happy: '🐺', hungry: '🐕‍🦺', sad: '🐩', weak: '🦮', eating: '🦴', playing: '🐕', normal: '🐕', excited: '🦊', bored: '😑', sick: '🤢', sleepy: '😪', 'eating-catfood': '🦴', 'eating-can': '🤤', 'eating-snack': '😋', 'playing-ball': '🐺', 'playing-wand': '🦊', 'playing-walk': '🐺' },
}

const RABBIT_EMOJI_MAP: Record<EvolutionStage, Record<PetMood, string>> = {
  0: { happy: '🥚', normal: '🥚', hungry: '🥚', sad: '🥚', weak: '🥚', eating: '🥚', playing: '🥚', excited: '🥚', bored: '🥚', sick: '🥚', sleepy: '🥚', 'eating-catfood': '🥚', 'eating-can': '🥚', 'eating-snack': '🥚', 'playing-ball': '🥚', 'playing-wand': '🥚', 'playing-walk': '🥚' },
  1: { happy: '🐰', hungry: '🐇', sad: '🐰', weak: '🐇', eating: '🥕', playing: '🐰', normal: '🐇', excited: '🐰', bored: '🐇', sick: '🤒', sleepy: '😴', 'eating-catfood': '🥕', 'eating-can': '🤤', 'eating-snack': '😋', 'playing-ball': '🐰', 'playing-wand': '🐇', 'playing-walk': '🐰' },
  2: { happy: '🐰', hungry: '🐇', sad: '🐰', weak: '🐇', eating: '🥕', playing: '🐰', normal: '🐇', excited: '🐰', bored: '🐇', sick: '🤒', sleepy: '😴', 'eating-catfood': '🥕', 'eating-can': '🤤', 'eating-snack': '😋', 'playing-ball': '🐰', 'playing-wand': '🐇', 'playing-walk': '🐰' },
  3: { happy: '🐰', hungry: '🐇', sad: '🐰', weak: '🐇', eating: '🥕', playing: '🐰', normal: '🐇', excited: '🐇', bored: '🐇', sick: '🤢', sleepy: '😪', 'eating-catfood': '🥕', 'eating-can': '🤤', 'eating-snack': '😋', 'playing-ball': '🐰', 'playing-wand': '🐇', 'playing-walk': '🐰' },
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

const MOOD_ANIMATION_MAP: Record<PetMood, string> = {
  happy: 'mood-happy',
  normal: 'pet-breathe',
  hungry: 'mood-hungry',
  sad: 'mood-sad',
  weak: 'mood-weak',
  eating: 'mood-eating',
  playing: 'mood-playing',
  excited: 'mood-excited',
  bored: 'mood-bored',
  sick: 'mood-sick',
  sleepy: 'mood-sleepy',
  'eating-catfood': 'mood-eating-catfood',
  'eating-can': 'mood-eating-can',
  'eating-snack': 'mood-eating-snack',
  'playing-ball': 'mood-playing-ball',
  'playing-wand': 'mood-playing-wand',
  'playing-walk': 'mood-playing-walk',
}

function getMood(hunger: number, happiness: number): PetMood {
  if (hunger >= 90 && happiness >= 90) return 'excited'
  if (hunger >= 70 && happiness >= 70) return 'happy'
  if (hunger < 20 && happiness < 20) return 'sick'
  if (hunger < 30 && happiness < 30) return 'weak'
  if (hunger < 30) return 'hungry'
  if (happiness < 30) return 'sad'
  const currentHour = new Date().getHours()
  if ((currentHour >= 23 || currentHour < 6) && happiness < 60) return 'sleepy'
  if (hunger >= 50 && hunger <= 65 && happiness >= 40 && happiness <= 55) return 'bored'
  return 'normal'
}

function getMoodText(mood: PetMood, petType: PetType): string {
  switch (mood) {
    case 'happy':
      return '开心~'
    case 'hungry':
      return '好饿...'
    case 'sad':
      return '好难过...'
    case 'weak':
      return '没力气了...'
    case 'eating':
      return '好吃！'
    case 'playing':
      return '好玩！'
    case 'excited':
      return '超兴奋！'
    case 'bored':
      return '好无聊呀...'
    case 'sick':
      return '好像生病了...'
    case 'sleepy':
      return '好困，想睡觉...'
    case 'eating-catfood':
      return '猫粮真香！'
    case 'eating-can':
      return '罐头太好吃了！'
    case 'eating-snack':
      return '零食真脆！'
    case 'playing-ball':
      return '追球真开心！'
    case 'playing-wand':
      return '逗猫棒好好玩！'
    case 'playing-walk':
      return '散步真舒服~'
    default:
      return petType === 'cat' ? '喵~' : petType === 'dog' ? '汪~' : '蹦~'
  }
}

export function PetDisplay({ actionMood, previewSkinColor, previewAccessory }: PetDisplayProps) {
  const currentPet = usePetStore((s) => s.pets.find(p => p.id === s.currentPetId) || s.pets[0])
  const { hunger, happiness, petName, totalFeedCount, totalPlayCount, petType } = currentPet
  const totalActionCount = totalFeedCount + totalPlayCount

  const skinColor = previewSkinColor ?? currentPet.skinColor
  const accessory = previewAccessory ?? currentPet.accessory

  let stage: EvolutionStage = 0
  for (const t of STAGE_THRESHOLDS) {
    if (totalActionCount >= t.requiredCount) stage = t.stage
  }

  const baseMood = getMood(hunger, happiness)
  const currentMood = actionMood || baseMood

  const [displayMood, setDisplayMood] = useState<PetMood>(currentMood)
  const [isTransitioning, setIsTransitioning] = useState(false)
  const prevMoodRef = useRef<PetMood>(currentMood)

  useEffect(() => {
    if (prevMoodRef.current !== currentMood) {
      setIsTransitioning(true)
      const timer = setTimeout(() => {
        setDisplayMood(currentMood)
        prevMoodRef.current = currentMood
        setTimeout(() => setIsTransitioning(false), 50)
      }, 300)
      return () => clearTimeout(timer)
    }
  }, [currentMood])

  const emoji = PET_EMOJI_MAP[petType][stage][displayMood]
  const moodText = getMoodText(displayMood, petType)
  const moodAnimation = MOOD_ANIMATION_MAP[displayMood]
  const stageInfo = STAGE_THRESHOLDS[stage]
  const sizeClass = STAGE_SIZE_MAP[stage]
  const nextStage = STAGE_THRESHOLDS.find((t) => t.stage === stage + 1)
  const progressText = nextStage
    ? `距下一阶段还需 ${nextStage.requiredCount - totalActionCount} 次互动`
    : '已达最终形态！'

  const skinFilter = SKIN_COLOR_INFO[skinColor].filter
  const accessoryEmoji = accessory ? ACCESSORY_INFO[accessory].emoji : null
  const accessoryPosition = accessory ? ACCESSORY_INFO[accessory].position : null

  const accessoryStyle = (() => {
    switch (accessoryPosition) {
      case 'top':
        return 'top-0 left-1/2 -translate-x-1/2 -translate-y-4 md:-translate-y-6'
      case 'head':
        return 'top-2 right-0 -translate-x-2 md:-translate-x-4'
      case 'face':
        return 'top-1/3 left-1/2 -translate-x-1/2'
      case 'neck':
        return 'bottom-0 left-1/2 -translate-x-1/2 translate-y-2 md:translate-y-4'
      default:
        return ''
    }
  })()

  const accessorySizeClass = (() => {
    switch (stage) {
      case 0: return 'text-2xl md:text-3xl'
      case 1: return 'text-3xl md:text-4xl'
      case 2: return 'text-4xl md:text-5xl'
      case 3: return 'text-5xl md:text-6xl'
      default: return 'text-3xl'
    }
  })()

  return (
    <div className="flex flex-col items-center">
      <div className="relative mb-4">
        <div className="absolute inset-0 bg-gradient-radial from-peach-200/40 to-transparent rounded-full blur-3xl scale-150" />
        <div className={`relative ${moodAnimation}`}>
          {accessoryEmoji && (
            <span
              className={`absolute ${accessoryStyle} ${accessorySizeClass} select-none z-10 pointer-events-none animate-bounce`}
              style={{ animationDuration: '3s' }}
            >
              {accessoryEmoji}
            </span>
          )}
          <span
            className={`${sizeClass} select-none block transition-all duration-500 ease-out ${
              isTransitioning ? 'opacity-0 scale-75 blur-sm' : 'opacity-100 scale-100 blur-0'
            }`}
            style={{ filter: skinFilter }}
          >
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
      <p className={`text-gray-500 text-sm transition-all duration-300 ${isTransitioning ? 'opacity-0 translate-y-1' : 'opacity-100 translate-y-0'}`}>{moodText}</p>
      <p className="text-gray-400 text-xs mt-1">{progressText}</p>
    </div>
  )
}
