import { useState } from 'react'
import { Cookie, Gamepad2 } from 'lucide-react'
import { usePetStore } from '@/store/usePetStore'

interface ActionButtonsProps {
  onAction: (action: 'feed' | 'play') => void
}

export function ActionButtons({ onAction }: ActionButtonsProps) {
  const feed = usePetStore((state) => state.feed)
  const play = usePetStore((state) => state.play)
  const [feedPressed, setFeedPressed] = useState(false)
  const [playPressed, setPlayPressed] = useState(false)

  const handleFeed = () => {
    setFeedPressed(true)
    feed()
    onAction('feed')
    setTimeout(() => setFeedPressed(false), 300)
  }

  const handlePlay = () => {
    setPlayPressed(true)
    play()
    onAction('play')
    setTimeout(() => setPlayPressed(false), 300)
  }

  return (
    <div className="flex gap-4 w-full">
      <button
        onClick={handleFeed}
        className={`flex-1 flex items-center justify-center gap-2 py-4 px-6 rounded-2xl text-white font-bold text-lg transition-all duration-200 shadow-lg
          bg-gradient-to-b from-orange-400 to-orange-500
          hover:from-orange-300 hover:to-orange-400 hover:shadow-xl hover:-translate-y-0.5
          active:translate-y-0.5 active:shadow-md
          ${feedPressed ? 'scale-95' : 'scale-100'}`}
      >
        <Cookie className="w-6 h-6" />
        <span>喂食</span>
      </button>

      <button
        onClick={handlePlay}
        className={`flex-1 flex items-center justify-center gap-2 py-4 px-6 rounded-2xl text-white font-bold text-lg transition-all duration-200 shadow-lg
          bg-gradient-to-b from-green-400 to-green-500
          hover:from-green-300 hover:to-green-400 hover:shadow-xl hover:-translate-y-0.5
          active:translate-y-0.5 active:shadow-md
          ${playPressed ? 'scale-95' : 'scale-100'}`}
      >
        <Gamepad2 className="w-6 h-6" />
        <span>玩耍</span>
      </button>
    </div>
  )
}
