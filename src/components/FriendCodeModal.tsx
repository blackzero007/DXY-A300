import { useState } from 'react'
import { X, Users, ArrowRight, AlertCircle } from 'lucide-react'
import { parseFriendCode, type SharePetData } from '@/utils/share'

interface FriendCodeModalProps {
  isOpen: boolean
  onClose: () => void
  onViewPet: (data: SharePetData) => void
}

export function FriendCodeModal({ isOpen, onClose, onViewPet }: FriendCodeModalProps) {
  const [code, setCode] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = () => {
    const trimmedCode = code.trim()
    if (!trimmedCode) {
      setError('请输入好友码')
      return
    }

    const data = parseFriendCode(trimmedCode)
    if (data) {
      setError('')
      onViewPet(data)
      setCode('')
    } else {
      setError('好友码无效，请检查后重新输入')
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSubmit()
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
      <div className="w-full max-w-sm bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl p-8 border border-white/50">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-br from-purple-400 to-pink-400 rounded-2xl flex items-center justify-center text-white shadow-lg">
              <Users className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-800">查看好友宠物</h2>
              <p className="text-sm text-gray-500">输入好友码查看TA的宠物</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-gray-100 text-gray-500 hover:text-gray-700 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mb-6">
          <label className="text-sm font-medium text-gray-700 mb-2 block">
            好友码
          </label>
          <div className="relative">
            <input
              type="text"
              value={code}
              onChange={(e) => {
                setCode(e.target.value)
                if (error) setError('')
              }}
              onKeyDown={handleKeyDown}
              placeholder="请输入好友码"
              autoFocus
              className={`w-full px-4 py-3 rounded-xl border-2 focus:outline-none text-center text-lg font-mono transition-colors ${
                error
                  ? 'border-red-300 focus:border-red-400 bg-red-50/50'
                  : 'border-gray-200 focus:border-purple-400'
              }`}
            />
          </div>
          {error && (
            <div className="flex items-center gap-1.5 mt-2 text-red-500 text-sm">
              <AlertCircle className="w-4 h-4" />
              <span>{error}</span>
            </div>
          )}
        </div>

        <button
          onClick={handleSubmit}
          disabled={!code.trim()}
          className={`w-full flex items-center justify-center gap-2 py-3 px-6 rounded-xl font-bold text-white transition-all duration-200 ${
            code.trim()
              ? 'bg-gradient-to-b from-purple-400 to-purple-500 hover:from-purple-300 hover:to-purple-400 shadow-lg hover:shadow-xl'
              : 'bg-gray-300 cursor-not-allowed'
          }`}
        >
          <span>查看宠物</span>
          <ArrowRight className="w-5 h-5" />
        </button>

        <p className="text-center text-xs text-gray-400 mt-4">
          好友码是一串以 PET- 开头的字符
        </p>
      </div>
    </div>
  )
}
