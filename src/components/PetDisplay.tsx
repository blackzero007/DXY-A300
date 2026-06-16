import { usePetStore } from '@/store/usePetStore'

type PetMood = 'happy' | 'normal' | 'hungry' | 'sad' | 'weak' | 'eating' | 'playing'

interface PetDisplayProps {
  actionMood?: 'eating' | 'playing' | null
}

function getMood(hunger: number, happiness: number): PetMood {
  if (hunger >= 70 && happiness >= 70) return 'happy'
  if (hunger < 30 && happiness < 30) return 'weak'
  if (hunger < 30) return 'hungry'
  if (happiness < 30) return 'sad'
  return 'normal'
}

function getPetEmoji(mood: PetMood): string {
  switch (mood) {
    case 'happy':
      return '😸'
    case 'hungry':
      return '😿'
    case 'sad':
      return '😾'
    case 'weak':
      return '🙀'
    case 'eating':
      return '😻'
    case 'playing':
      return '😺'
    default:
      return '🐱'
  }
}

function getMoodText(mood: PetMood): string {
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
      return '喵~'
  }
}

export function PetDisplay({ actionMood }: PetDisplayProps) {
  const { hunger, happiness, petName } = usePetStore()
  const baseMood = getMood(hunger, happiness)
  const currentMood = actionMood || baseMood
  const emoji = getPetEmoji(currentMood)
  const moodText = getMoodText(currentMood)

  return (
    <div className="flex flex-col items-center">
      <div className="relative mb-4">
        <div className="absolute inset-0 bg-gradient-radial from-peach-200/40 to-transparent rounded-full blur-3xl scale-150" />
        <div className="relative pet-breathe">
          <span className="text-8xl md:text-9xl select-none block">
            {emoji}
          </span>
        </div>
      </div>
      <h2 className="text-2xl font-bold text-gray-800 mb-1">{petName}</h2>
      <p className="text-gray-500 text-sm">{moodText}</p>
    </div>
  )
}
