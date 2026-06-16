import { useState } from 'react'
import { PetDisplay } from '@/components/PetDisplay'
import { StatusBar } from '@/components/StatusBar'
import { ActionButtons } from '@/components/ActionButtons'
import { usePetDecay } from '@/hooks/usePetDecay'
import { usePetStore } from '@/store/usePetStore'

export default function Home() {
  usePetDecay()
  const [actionMood, setActionMood] = useState<'eating' | 'playing' | null>(null)
  const { hunger, happiness } = usePetStore()

  const handleAction = (action: 'feed' | 'play') => {
    setActionMood(action === 'feed' ? 'eating' : 'playing')
    setTimeout(() => setActionMood(null), 1000)
  }

  const isLowStatus = hunger < 30 || happiness < 30

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4 bg-gradient-to-br from-cream-50 via-peach-50 to-mint-50">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-peach-200/30 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-mint-200/30 rounded-full blur-3xl" />
      </div>

      <div className="relative w-full max-w-md">
        <div className={`bg-white/80 backdrop-blur-sm rounded-3xl shadow-2xl p-8 border border-white/50 transition-all duration-500 ${isLowStatus ? 'ring-2 ring-red-300/50' : ''}`}>
          <div className="mb-8">
            <PetDisplay actionMood={actionMood} />
          </div>

          <div className="mb-8">
            <StatusBar />
          </div>

          <ActionButtons onAction={handleAction} />

          <p className="text-center text-gray-400 text-xs mt-6">
            记得定时照顾你的小宠物哦~
          </p>
        </div>
      </div>
    </div>
  )
}
