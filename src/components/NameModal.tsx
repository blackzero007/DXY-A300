import { useState, useEffect } from 'react'
import { usePetStore } from '@/store/usePetStore'
import { PET_TYPE_INFO } from '@/utils/storage'

interface NameModalProps {
  isOpen: boolean
  onClose?: () => void
  onConfirm?: (name: string) => void
  initialName?: string
  title?: string
  showCancel?: boolean
}

export function NameModal({
  isOpen,
  onClose,
  onConfirm,
  initialName = '',
  title = '给你的宠物起个名字吧',
  showCancel = true,
}: NameModalProps) {
  const [name, setName] = useState(initialName)
  const setPetName = usePetStore((state) => state.setPetName)
  const currentPet = usePetStore((s) => s.pets.find(p => p.id === s.currentPetId) || s.pets[0])
  const petEmoji = PET_TYPE_INFO[currentPet.petType].emoji

  useEffect(() => {
    if (isOpen) {
      setName(initialName)
    }
  }, [isOpen, initialName])

  const handleConfirm = () => {
    const trimmedName = name.trim()
    if (trimmedName) {
      setPetName(trimmedName)
      onConfirm?.(trimmedName)
      onClose?.()
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleConfirm()
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
      <div className="w-full max-w-sm bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl p-8 border border-white/50">
        <div className="text-center mb-6">
          <div className="text-5xl mb-4">{petEmoji}</div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">{title}</h2>
          <p className="text-gray-500 text-sm">起一个可爱的名字吧~</p>
        </div>

        <div className="mb-6">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="请输入宠物名字"
            maxLength={10}
            autoFocus
            className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-peach-400 focus:outline-none text-center text-lg font-medium text-gray-800 placeholder-gray-400 transition-colors"
          />
          <p className="text-right text-xs text-gray-400 mt-1">{name.length}/10</p>
        </div>

        <div className="flex gap-3">
          {showCancel && (
            <button
              onClick={onClose}
              className="flex-1 py-3 px-6 rounded-xl font-bold text-gray-600 bg-gray-100 hover:bg-gray-200 transition-colors"
            >
              取消
            </button>
          )}
          <button
            onClick={handleConfirm}
            disabled={!name.trim()}
            className={`flex-1 py-3 px-6 rounded-xl font-bold text-white transition-all duration-200
              ${name.trim()
                ? 'bg-gradient-to-b from-peach-400 to-peach-500 hover:from-peach-300 hover:to-peach-400 shadow-lg hover:shadow-xl'
                : 'bg-gray-300 cursor-not-allowed'}`}
          >
            确定
          </button>
        </div>
      </div>
    </div>
  )
}
