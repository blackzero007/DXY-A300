import { Heart, Cookie } from 'lucide-react'
import { useState, useEffect, useRef } from 'react'
import { usePetStore, type StatusChange } from '@/store/usePetStore'
import { playWhimperSound } from '@/utils/sound'

interface StatusBarProps {
  type: 'hunger' | 'happiness'
  label: string
  icon: 'cookie' | 'heart'
}

interface FloatNumber {
  id: string
  amount: number
  timestamp: number
}

const NOTIFICATION_THRESHOLD = 20
const NOTIFICATION_COOLDOWN = 60000

function StatusBarItem({ type, label, icon }: StatusBarProps) {
  const currentPet = usePetStore((s) => s.pets.find(p => p.id === s.currentPetId) || s.pets[0])
  const allStatusChanges = usePetStore((s) => s.statusChanges)
  const clearStatusChange = usePetStore((s) => s.clearStatusChange)

  const value = currentPet[type]
  const percentage = Math.max(0, Math.min(100, value))
  const isCritical = percentage < NOTIFICATION_THRESHOLD
  const [bumpAnimation, setBumpAnimation] = useState<'green' | 'red' | null>(null)
  const [floatNumbers, setFloatNumbers] = useState<FloatNumber[]>([])
  const lastNotificationTime = useRef<Record<string, number>>({})
  const processedChanges = useRef<Set<string>>(new Set())

  useEffect(() => {
    const petChanges = allStatusChanges.filter(
      sc => sc.petId === currentPet.id && sc.type === type && !processedChanges.current.has(sc.id)
    )

    if (petChanges.length === 0) return

    const newFloats: FloatNumber[] = []
    let totalPositive = 0
    let totalNegative = 0

    petChanges.forEach((sc: StatusChange) => {
      processedChanges.current.add(sc.id)
      newFloats.push({
        id: sc.id,
        amount: sc.amount,
        timestamp: sc.timestamp,
      })
      if (sc.amount > 0) {
        totalPositive += sc.amount
      } else {
        totalNegative += sc.amount
      }
      setTimeout(() => {
        clearStatusChange(sc.id)
      }, 1200)
    })

    if (newFloats.length > 0) {
      setFloatNumbers(prev => [...prev, ...newFloats])
      setTimeout(() => {
        setFloatNumbers(prev => prev.filter(f => !newFloats.find(nf => nf.id === f.id)))
      }, 1100)
    }

    if (totalPositive > 0) {
      setBumpAnimation('green')
      setTimeout(() => setBumpAnimation(null), 600)
    } else if (totalNegative < 0) {
      setBumpAnimation('red')
      setTimeout(() => setBumpAnimation(null), 600)
    }
  }, [allStatusChanges, currentPet.id, type, clearStatusChange])

  useEffect(() => {
    if (!isCritical) return

    const now = Date.now()
    const lastTime = lastNotificationTime.current[currentPet.id + '_' + type] || 0
    if (now - lastTime < NOTIFICATION_COOLDOWN) return

    lastNotificationTime.current[currentPet.id + '_' + type] = now

    playWhimperSound()

    if ('Notification' in window) {
      if (Notification.permission === 'granted') {
        showNotification(type, percentage, currentPet.petName)
      } else if (Notification.permission !== 'denied') {
        Notification.requestPermission().then(permission => {
          if (permission === 'granted') {
            showNotification(type, percentage, currentPet.petName)
          }
        })
      }
    }
  }, [isCritical, percentage, currentPet.id, currentPet.petName, type])

  const getBarColor = () => {
    if (isCritical) return ''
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

  const getIconClasses = () => {
    const base = 'w-5 h-5 transition-all'
    if (isCritical) {
      return `${base} text-red-500 status-icon-critical`
    }
    if (bumpAnimation === 'green') {
      return `${base} text-green-500 status-bump-green`
    }
    if (bumpAnimation === 'red') {
      return `${base} text-red-400 status-bump-red`
    }
    return `${base} ${type === 'hunger' ? 'text-orange-400' : 'text-green-400'}`
  }

  const getValueClasses = () => {
    if (isCritical) {
      return 'text-sm font-bold status-value-critical'
    }
    if (bumpAnimation === 'green') {
      return 'text-sm font-bold text-green-500 status-bump-green'
    }
    if (bumpAnimation === 'red') {
      return 'text-sm font-bold text-red-400 status-bump-red'
    }
    return `text-sm font-bold ${isCritical ? 'text-red-400' : 'text-gray-600'}`
  }

  return (
    <div className="w-full relative">
      <div className="flex items-center justify-between mb-2 relative">
        <div className="flex items-center gap-2">
          {icon === 'cookie' ? (
            <Cookie className={getIconClasses()} />
          ) : (
            <Heart className={getIconClasses()} />
          )}
          <span className="text-sm font-medium text-gray-700">{label}</span>
        </div>
        <div className="relative">
          <span className={getValueClasses()}>
            {Math.round(percentage)}%
          </span>
          {floatNumbers.map(fn => (
            <span
              key={fn.id}
              className={`status-float-number ${fn.amount > 0 ? 'status-float-positive' : 'status-float-negative'}`}
              style={{ right: 0, top: -4 }}
            >
              {fn.amount > 0 ? `+${fn.amount}` : fn.amount}
            </span>
          ))}
        </div>
      </div>
      <div className="w-full h-4 bg-gray-200 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ease-out ${getBarColor()} ${isCritical ? 'status-bar-critical' : ''}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  )
}

function showNotification(type: 'hunger' | 'happiness', percentage: number, petName: string) {
  const statusName = type === 'hunger' ? '饱食度' : '快乐度'
  const emoji = type === 'hunger' ? '🍖' : '💕'
  const action = type === 'hunger' ? '喂食' : '玩耍'

  try {
    new Notification(`${petName}需要你的照顾！${emoji}`, {
      body: `${statusName}已降至 ${Math.round(percentage)}%，快来${action}吧~`,
      icon: '/favicon.svg',
      tag: `pet-${type}-low`,
      requireInteraction: false,
    })
  } catch {
    console.warn('无法发送浏览器通知')
  }
}

export function StatusBar() {
  return (
    <div className="w-full space-y-4">
      <StatusBarItem type="hunger" label="饱食度" icon="cookie" />
      <StatusBarItem type="happiness" label="快乐度" icon="heart" />
    </div>
  )
}
