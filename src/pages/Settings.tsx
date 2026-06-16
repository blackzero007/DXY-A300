import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Edit3 } from 'lucide-react'
import { usePetStore } from '@/store/usePetStore'
import { NameModal } from '@/components/NameModal'

export default function Settings() {
  const navigate = useNavigate()
  const { petName } = usePetStore()
  const [showNameModal, setShowNameModal] = useState(false)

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
            <h1 className="flex-1 text-center text-xl font-bold text-gray-800 -ml-8">设置</h1>
          </div>

          <div className="p-6 space-y-4">
            <div className="flex items-center justify-between p-4 bg-white/60 rounded-2xl">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-peach-100 flex items-center justify-center">
                  <span className="text-xl">🐱</span>
                </div>
                <div>
                  <p className="text-sm text-gray-500">宠物昵称</p>
                  <p className="font-bold text-gray-800">{petName}</p>
                </div>
              </div>
              <button
                onClick={() => setShowNameModal(true)}
                className="p-2 rounded-xl bg-peach-100 text-peach-600 hover:bg-peach-200 transition-colors"
              >
                <Edit3 className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 bg-white/60 rounded-2xl">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl bg-mint-100 flex items-center justify-center">
                  <span className="text-xl">ℹ️</span>
                </div>
                <p className="text-sm text-gray-500">关于</p>
              </div>
              <p className="text-xs text-gray-400">虚拟宠物 v1.0</p>
              <p className="text-xs text-gray-400 mt-1">用爱陪伴你的每一天~</p>
            </div>
          </div>
        </div>
      </div>

      <NameModal
        isOpen={showNameModal}
        onClose={() => setShowNameModal(false)}
        initialName={petName}
        title="修改宠物昵称"
      />
    </div>
  )
}
