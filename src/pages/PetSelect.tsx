import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Plus, Check, Edit3 } from 'lucide-react'
import { usePetStore } from '@/store/usePetStore'
import { NameModal } from '@/components/NameModal'
import { PET_TYPE_INFO, STAGE_THRESHOLDS, computeStage, type PetType } from '@/utils/storage'

export default function PetSelect() {
  const navigate = useNavigate()
  const pets = usePetStore((s) => s.pets)
  const currentPetId = usePetStore((s) => s.currentPetId)
  const switchPet = usePetStore((s) => s.switchPet)
  const addPet = usePetStore((s) => s.addPet)
  const [showAddModal, setShowAddModal] = useState(false)
  const [showNameModal, setShowNameModal] = useState(false)
  const [selectedType, setSelectedType] = useState<PetType | null>(null)

  const handleAddPet = (type: PetType) => {
    setSelectedType(type)
    setShowAddModal(false)
    const newPet = addPet(type)
    switchPet(newPet.id)
    setShowNameModal(true)
  }

  const handleSelectPet = (petId: string) => {
    switchPet(petId)
    navigate('/')
  }

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-cream-50 via-peach-50 to-mint-50">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-peach-200/30 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-mint-200/30 rounded-full blur-3xl" />
      </div>

      <div className="relative w-full max-w-md mx-auto p-4">
        <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-2xl border border-white/50 overflow-hidden">
          <div className="flex items-center p-6 border-b border-gray-100">
            <button
              onClick={() => navigate('/')}
              className="p-2 -ml-2 rounded-xl hover:bg-gray-100 transition-colors"
            >
              <ArrowLeft className="w-6 h-6 text-gray-600" />
            </button>
            <h1 className="flex-1 text-center text-xl font-bold text-gray-800 -ml-8">我的宠物</h1>
          </div>

          <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
            {pets.map((pet) => {
              const stage = computeStage(pet.totalFeedCount + pet.totalPlayCount)
              const stageInfo = STAGE_THRESHOLDS[stage]
              const isSelected = pet.id === currentPetId
              const typeInfo = PET_TYPE_INFO[pet.petType]

              return (
                <div
                  key={pet.id}
                  className={`relative p-4 rounded-2xl border-2 transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-purple-50 border-purple-300 shadow-md'
                      : 'bg-white/60 border-gray-100 hover:bg-white/80 hover:border-gray-200'
                  }`}
                  onClick={() => handleSelectPet(pet.id)}
                >
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-peach-100 to-mint-100 flex items-center justify-center text-4xl">
                      {typeInfo.emoji}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-bold text-gray-800 truncate">{pet.petName}</h3>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-gradient-to-r from-amber-100 to-orange-100 text-orange-600 border border-orange-200 flex-shrink-0">
                          {stageInfo.name}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 mb-2">{typeInfo.name}</p>
                      <div className="flex gap-4 text-xs text-gray-400">
                        <span>🍖 {pet.hunger}%</span>
                        <span>💚 {pet.happiness}%</span>
                      </div>
                    </div>
                    {isSelected && (
                      <div className="w-8 h-8 rounded-full bg-purple-500 flex items-center justify-center flex-shrink-0">
                        <Check className="w-5 h-5 text-white" />
                      </div>
                    )}
                  </div>

                  <div className="mt-3 flex gap-2">
                    <div className="flex-1">
                      <div className="flex justify-between text-[10px] text-gray-400 mb-1">
                        <span>饱食度</span>
                        <span>{pet.hunger}%</span>
                      </div>
                      <div className="w-full h-1.5 bg-gray-200 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-orange-400 rounded-full transition-all"
                          style={{ width: `${pet.hunger}%` }}
                        />
                      </div>
                    </div>
                    <div className="flex-1">
                      <div className="flex justify-between text-[10px] text-gray-400 mb-1">
                        <span>快乐度</span>
                        <span>{pet.happiness}%</span>
                      </div>
                      <div className="w-full h-1.5 bg-gray-200 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-green-400 rounded-full transition-all"
                          style={{ width: `${pet.happiness}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}

            <button
              onClick={() => setShowAddModal(true)}
              className="w-full p-4 bg-white/40 rounded-2xl border-2 border-dashed border-gray-300 hover:border-purple-300 hover:bg-purple-50/50 transition-all flex items-center justify-center gap-2 text-gray-500 hover:text-purple-500"
            >
              <Plus className="w-5 h-5" />
              <span className="font-medium">添加新宠物</span>
            </button>
          </div>
        </div>
      </div>

      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <div className="w-full max-w-sm bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl p-8 border border-white/50">
            <div className="text-center mb-6">
              <div className="text-5xl mb-4">🐾</div>
              <h2 className="text-2xl font-bold text-gray-800 mb-2">选择宠物类型</h2>
              <p className="text-gray-500 text-sm">你想养一只什么宠物呢？</p>
            </div>

            <div className="space-y-3 mb-6">
              {(Object.keys(PET_TYPE_INFO) as PetType[]).map((type) => {
                const info = PET_TYPE_INFO[type]
                return (
                  <button
                    key={type}
                    onClick={() => handleAddPet(type)}
                    className="w-full p-4 bg-white/60 rounded-2xl border-2 border-gray-100 hover:border-purple-300 hover:bg-purple-50/50 transition-all flex items-center gap-4"
                  >
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-peach-100 to-mint-100 flex items-center justify-center text-3xl">
                      {info.emoji}
                    </div>
                    <div className="text-left">
                      <h3 className="font-bold text-gray-800">{info.name}</h3>
                      <p className="text-xs text-gray-500">初始名字：{info.defaultName}</p>
                    </div>
                  </button>
                )
              })}
            </div>

            <button
              onClick={() => setShowAddModal(false)}
              className="w-full py-3 px-6 rounded-xl font-bold text-gray-600 bg-gray-100 hover:bg-gray-200 transition-colors"
            >
              取消
            </button>
          </div>
        </div>
      )}

      <NameModal
        isOpen={showNameModal}
        onClose={() => {
          setShowNameModal(false)
        }}
        initialName={selectedType ? PET_TYPE_INFO[selectedType].defaultName : ''}
        title="给新宠物起个名字吧"
        showCancel={false}
      />
    </div>
  )
}
