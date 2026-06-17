import { useState, useEffect } from 'react'
import { X, Download, Link2, Copy, Check, Image as ImageIcon } from 'lucide-react'
import {
  generateShareCard,
  generateFriendCode,
  generateShareLink,
  downloadImage,
  copyToClipboard,
  getSharePetData,
  type SharePetData,
} from '@/utils/share'
import type { PetState } from '@/utils/storage'

interface ShareModalProps {
  isOpen: boolean
  onClose: () => void
  pet: PetState
}

export function ShareModal({ isOpen, onClose, pet }: ShareModalProps) {
  const [cardImage, setCardImage] = useState<string>('')
  const [loading, setLoading] = useState(false)
  const [friendCode, setFriendCode] = useState('')
  const [shareLink, setShareLink] = useState('')
  const [copiedCode, setCopiedCode] = useState(false)
  const [copiedLink, setCopiedLink] = useState(false)
  const [activeTab, setActiveTab] = useState<'card' | 'code'>('card')

  useEffect(() => {
    if (isOpen && pet) {
      const code = generateFriendCode(pet)
      setFriendCode(code)
      setShareLink(generateShareLink(code))
      generateCard()
    }
  }, [isOpen, pet])

  const generateCard = async () => {
    setLoading(true)
    try {
      const data = getSharePetData(pet)
      const img = await generateShareCard(data)
      setCardImage(img)
    } catch (error) {
      console.error('生成分享卡片失败:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleDownload = () => {
    if (cardImage) {
      downloadImage(cardImage, `${pet.petName}-分享卡片.png`)
    }
  }

  const handleCopyCode = async () => {
    const success = await copyToClipboard(friendCode)
    if (success) {
      setCopiedCode(true)
      setTimeout(() => setCopiedCode(false), 2000)
    }
  }

  const handleCopyLink = async () => {
    const success = await copyToClipboard(shareLink)
    if (success) {
      setCopiedLink(true)
      setTimeout(() => setCopiedLink(false), 2000)
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
      <div className="w-full max-w-md bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl border border-white/50 overflow-hidden">
        <div className="flex items-center justify-between p-5 border-b border-gray-100">
          <h2 className="text-xl font-bold text-gray-800">分享宠物</h2>
          <button
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-gray-100 text-gray-500 hover:text-gray-700 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex border-b border-gray-100">
          <button
            onClick={() => setActiveTab('card')}
            className={`flex-1 py-3 text-sm font-medium transition-colors ${
              activeTab === 'card'
                ? 'text-peach-500 border-b-2 border-peach-500'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <div className="flex items-center justify-center gap-2">
              <ImageIcon className="w-4 h-4" />
              <span>分享卡片</span>
            </div>
          </button>
          <button
            onClick={() => setActiveTab('code')}
            className={`flex-1 py-3 text-sm font-medium transition-colors ${
              activeTab === 'code'
                ? 'text-peach-500 border-b-2 border-peach-500'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <div className="flex items-center justify-center gap-2">
              <Link2 className="w-4 h-4" />
              <span>好友码</span>
            </div>
          </button>
        </div>

        <div className="p-5">
          {activeTab === 'card' && (
            <div className="space-y-4">
              <div className="relative bg-gray-50 rounded-2xl overflow-hidden aspect-[3/4] flex items-center justify-center">
                {loading ? (
                  <div className="flex flex-col items-center gap-2 text-gray-400">
                    <div className="w-8 h-8 border-4 border-peach-200 border-t-peach-500 rounded-full animate-spin" />
                    <span className="text-sm">生成中...</span>
                  </div>
                ) : cardImage ? (
                  <img
                    src={cardImage}
                    alt="分享卡片"
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <div className="text-gray-400 text-sm">生成失败</div>
                )}
              </div>

              <button
                onClick={handleDownload}
                disabled={!cardImage || loading}
                className={`w-full flex items-center justify-center gap-2 py-3 px-6 rounded-xl font-bold text-white transition-all duration-200 ${
                  cardImage && !loading
                    ? 'bg-gradient-to-b from-peach-400 to-peach-500 hover:from-peach-300 hover:to-peach-400 shadow-lg hover:shadow-xl'
                    : 'bg-gray-300 cursor-not-allowed'
                }`}
              >
                <Download className="w-5 h-5" />
                <span>保存到本地相册</span>
              </button>

              <p className="text-center text-xs text-gray-400">
                长按图片也可以保存哦~
              </p>
            </div>
          )}

          {activeTab === 'code' && (
            <div className="space-y-5">
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">
                  好友码
                </label>
                <div className="flex gap-2">
                  <div className="flex-1 px-4 py-3 bg-gray-50 rounded-xl border border-gray-200 overflow-hidden">
                    <p className="text-sm font-mono text-gray-700 truncate">
                      {friendCode}
                    </p>
                  </div>
                  <button
                    onClick={handleCopyCode}
                    className={`px-4 py-3 rounded-xl font-medium text-sm transition-all duration-200 flex items-center gap-1 ${
                      copiedCode
                        ? 'bg-green-100 text-green-600'
                        : 'bg-peach-100 text-peach-600 hover:bg-peach-200'
                    }`}
                  >
                    {copiedCode ? (
                      <>
                        <Check className="w-4 h-4" />
                        <span>已复制</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" />
                        <span>复制</span>
                      </>
                    )}
                  </button>
                </div>
                <p className="text-xs text-gray-400 mt-2">
                  把好友码分享给朋友，对方输入后就能看到你的宠物啦~
                </p>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">
                  分享链接
                </label>
                <div className="flex gap-2">
                  <div className="flex-1 px-4 py-3 bg-gray-50 rounded-xl border border-gray-200 overflow-hidden">
                    <p className="text-sm text-gray-600 truncate">
                      {shareLink}
                    </p>
                  </div>
                  <button
                    onClick={handleCopyLink}
                    className={`px-4 py-3 rounded-xl font-medium text-sm transition-all duration-200 flex items-center gap-1 ${
                      copiedLink
                        ? 'bg-green-100 text-green-600'
                        : 'bg-mint-100 text-mint-600 hover:bg-mint-200'
                    }`}
                  >
                    {copiedLink ? (
                      <>
                        <Check className="w-4 h-4" />
                        <span>已复制</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" />
                        <span>复制</span>
                      </>
                    )}
                  </button>
                </div>
                <p className="text-xs text-gray-400 mt-2">
                  直接把链接分享给朋友，打开就能看到你的宠物~
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
