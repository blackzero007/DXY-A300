import { Heart, Cookie } from 'lucide-react'
import { usePetStore } from '@/store/usePetStore'

interface StatusBarProps {
  type: 'hunger' | 'happiness'
  label: string
  icon: 'cookie' | 'heart'
}

function StatusBarItem({ type, label, icon }: StatusBarProps) {
  const currentPet = usePetStore((s) => s.pets.find(p => p.id === s.currentPetId) || s.pets[0])
  const value = currentPet[type]
  const percentage = Math.max(0, Math.min(100, value))

  const getBarColor = () => {
    if (type === 'hunger') {
      if (percentage >= 70) return 'bg-orange-400'
      if (percentage >= 30) return 'bg-orange-300'
      return 'bg-red-400'
    } else {
      if (percentage >= 70) return 'bg-green-400'
      if (percentage >= 30) return 'bg-green-300'
      return 'bg-red-400'
    }
  }

  const isLow = percentage < 30

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          {icon === 'cookie' ? (
            <Cookie className={`w-5 h-5 ${isLow ? 'text-red-400 status-pulse' : 'text-orange-400'}`} />
          ) : (
            <Heart className={`w-5 h-5 ${isLow ? 'text-red-400 status-pulse' : 'text-green-400'}`} />
          )}
          <span className="text-sm font-medium text-gray-700">{label}</span>
        </div>
        <span className={`text-sm font-bold ${isLow ? 'text-red-400' : 'text-gray-600'}`}>
          {Math.round(percentage)}%
        </span>
      </div>
      <div className="w-full h-4 bg-gray-200 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ease-out ${getBarColor()}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  )
}

export function StatusBar() {
  return (
    <div className="w-full space-y-4">
      <StatusBarItem type="hunger" label="饱食度" icon="cookie" />
      <StatusBarItem type="happiness" label="快乐度" icon="heart" />
    </div>
  )
}
