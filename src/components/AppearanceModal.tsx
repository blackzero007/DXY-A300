import { useState, useEffect } from 'react'
import { X, Palette, Sparkles } from 'lucide-react'
import { usePetStore } from '@/store/usePetStore'
import { PetDisplay } from '@/components/PetDisplay'
import {
  SKIN_COLOR_INFO,
  ACCESSORY_INFO,
  type SkinColor,
  type Accessory,
} from '@/utils/storage'

interface AppearanceModalProps {
  isOpen: boolean
  onClose: () => void
}

export function AppearanceModal({ isOpen, onClose }: AppearanceModalProps) {
  const currentPet = usePetStore((s) => s.pets.find(p => p.id === s.currentPetId) || s.pets[0])
  const setSkinColor = usePetStore((s) => s.setSkinColor)
  const setAccessory = usePetStore((s) => s.setAccessory)

  const [selectedSkin, setSelectedSkin] = useState<SkinColor>(currentPet.skinColor)
  const [selectedAccessory, setSelectedAccessory] = useState<Accessory>(currentPet.accessory)
  const [activeTab, setActiveTab] = useState<'skin' | 'accessory'>('skin')

  useEffect(() => {
    if (isOpen) {
      setSelectedSkin(currentPet.skinColor)
      setSelectedAccessory(currentPet.accessory)
    }
  }, [isOpen, currentPet.skinColor, currentPet.accessory])

  const handleConfirm = () => {
    setSkinColor(selectedSkin)
    setAccessory(selectedAccessory)
    onClose()
  }

  const handleReset = () => {
    setSelectedSkin('orange')
    setSelectedAccessory(null)
  }

  if (!isOpen) return null

  const skinColors = Object.entries(SKIN_COLOR_INFO) as [SkinColor, typeof SKIN_COLOR_INFO[SkinColor]][]
  const accessories = Object.entries(ACCESSORY_INFO) as [NonNullable<Accessory>, typeof ACCESSORY_INFO[NonNullable<Accessory>]][]

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
      <div className="w-full max-w-md bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl border border-white/50 overflow-hidden max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-purple-500" />
            <h2 className="text-xl font-bold text-gray-800">外观定制</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-gray-100 transition-colors text-gray-500 hover:text-gray-700"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-4">
          <div className="flex-shrink-0 bg-gradient-to-br from-peach-50 via-mint-50 to-purple-50 rounded-2xl p-4 mb-4 border border-peach-100">
            <p className="text-xs text-gray-500 text-center mb-2">预览效果</p>
            <div className="transform scale-75 origin-center py-2">
              <PetDisplay previewSkinColor={selectedSkin} previewAccessory={selectedAccessory} />
            </div>
          </div>

          <div className="flex gap-2 mb-4">
            <button
              onClick={() => setActiveTab('skin')}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl font-medium text-sm transition-all duration-200 ${
                activeTab === 'skin'
                  ? 'bg-gradient-to-b from-orange-400 to-orange-500 text-white shadow-md'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              <Palette className="w-4 h-4" />
              皮肤颜色
            </button>
            <button
              onClick={() => setActiveTab('accessory')}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl font-medium text-sm transition-all duration-200 ${
                activeTab === 'accessory'
                  ? 'bg-gradient-to-b from-purple-400 to-purple-500 text-white shadow-md'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              <Sparkles className="w-4 h-4" />
              装饰品
            </button>
          </div>

          {activeTab === 'skin' && (
            <div>
              <p className="text-xs text-gray-500 mb-3">选择你喜欢的皮肤颜色</p>
              <div className="grid grid-cols-2 gap-3">
                {skinColors.map(([key, info]) => (
                  <button
                    key={key}
                    onClick={() => setSelectedSkin(key)}
                    className={`relative p-4 rounded-2xl border-2 transition-all duration-200 ${
                      selectedSkin === key
                        ? 'border-orange-400 bg-orange-50 shadow-md scale-[1.02]'
                        : 'border-gray-200 bg-white hover:border-orange-200 hover:bg-orange-50/50'
                    }`}
                  >
                    <div
                      className="w-12 h-12 rounded-full mx-auto mb-2 shadow-inner border-2 border-white"
                      style={{
                        backgroundColor: info.color,
                        filter: info.filter === 'none' ? 'none' : info.filter,
                      }}
                    />
                    <p className={`text-center font-medium text-sm ${
                      selectedSkin === key ? 'text-orange-600' : 'text-gray-700'
                    }`}>
                      {info.name}
                    </p>
                    {selectedSkin === key && (
                      <div className="absolute top-2 right-2 w-5 h-5 bg-orange-400 rounded-full flex items-center justify-center">
                        <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'accessory' && (
            <div>
              <p className="text-xs text-gray-500 mb-3">为你的宠物挑选装饰品</p>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => setSelectedAccessory(null)}
                  className={`relative p-4 rounded-2xl border-2 transition-all duration-200 ${
                    selectedAccessory === null
                      ? 'border-purple-400 bg-purple-50 shadow-md scale-[1.02]'
                      : 'border-gray-200 bg-white hover:border-purple-200 hover:bg-purple-50/50'
                  }`}
                >
                  <div className="w-12 h-12 rounded-full mx-auto mb-2 bg-gray-100 flex items-center justify-center border-2 border-white">
                    <X className="w-6 h-6 text-gray-400" />
                  </div>
                  <p className={`text-center font-medium text-sm ${
                    selectedAccessory === null ? 'text-purple-600' : 'text-gray-700'
                  }`}>
                    不佩戴
                  </p>
                  {selectedAccessory === null && (
                    <div className="absolute top-2 right-2 w-5 h-5 bg-purple-400 rounded-full flex items-center justify-center">
                      <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                  )}
                </button>
                {accessories.map(([key, info]) => (
                  <button
                    key={key}
                    onClick={() => setSelectedAccessory(key)}
                    className={`relative p-4 rounded-2xl border-2 transition-all duration-200 ${
                      selectedAccessory === key
                        ? 'border-purple-400 bg-purple-50 shadow-md scale-[1.02]'
                        : 'border-gray-200 bg-white hover:border-purple-200 hover:bg-purple-50/50'
                    }`}
                  >
                    <div className="w-12 h-12 rounded-full mx-auto mb-2 bg-gradient-to-br from-purple-100 to-pink-100 flex items-center justify-center text-3xl border-2 border-white">
                      {info.emoji}
                    </div>
                    <p className={`text-center font-medium text-sm ${
                      selectedAccessory === key ? 'text-purple-600' : 'text-gray-700'
                    }`}>
                      {info.name}
                    </p>
                    {selectedAccessory === key && (
                      <div className="absolute top-2 right-2 w-5 h-5 bg-purple-400 rounded-full flex items-center justify-center">
                        <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="flex-shrink-0 px-6 py-4 border-t border-gray-100 flex gap-3">
          <button
            onClick={handleReset}
            className="py-3 px-5 rounded-xl font-bold text-gray-600 bg-gray-100 hover:bg-gray-200 transition-colors text-sm"
          >
            重置
          </button>
          <button
            onClick={onClose}
            className="flex-1 py-3 px-6 rounded-xl font-bold text-gray-600 bg-gray-100 hover:bg-gray-200 transition-colors"
          >
            取消
          </button>
          <button
            onClick={handleConfirm}
            className="flex-1 py-3 px-6 rounded-xl font-bold text-white bg-gradient-to-b from-purple-400 to-purple-500 hover:from-purple-300 hover:to-purple-400 shadow-lg hover:shadow-xl transition-all duration-200"
          >
            确定
          </button>
        </div>
      </div>
    </div>
  )
}
