import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Edit3, Trophy, ChevronRight, PawPrint, Volume2, VolumeX, Bell, BellOff, Clock, Timer, BarChart3 } from 'lucide-react'
import { usePetStore } from '@/store/usePetStore'
import { useAchievementStore } from '@/store/useAchievementStore'
import { NameModal } from '@/components/NameModal'
import { STAGE_THRESHOLDS, PET_TYPE_INFO, type NotificationSettings } from '@/utils/storage'
import { ACHIEVEMENTS } from '@/utils/achievements'
import { isSoundEnabled, setSoundEnabled } from '@/utils/sound'
import {
  isNotificationSupported,
  requestNotificationPermission,
  getNotificationPermission,
  getNotificationSettings,
  updateNotificationSettings,
  INTERVAL_OPTIONS,
  DND_TIME_OPTIONS,
} from '@/utils/notification'

export default function Settings() {
  const navigate = useNavigate()
  const currentPet = usePetStore((s) => s.pets.find(p => p.id === s.currentPetId) || s.pets[0])
  const pets = usePetStore((s) => s.pets)
  const { petName, totalFeedCount, totalPlayCount, petType } = currentPet
  const { unlockedAchievements } = useAchievementStore()
  const [showNameModal, setShowNameModal] = useState(false)
  const [soundOn, setSoundOn] = useState(isSoundEnabled())
  const [notificationSettings, setNotificationSettings] = useState<NotificationSettings>(getNotificationSettings())
  const [notificationPermission, setNotificationPermission] = useState<NotificationPermission>('default')
  const totalActionCount = totalFeedCount + totalPlayCount

  useEffect(() => {
    setSoundOn(isSoundEnabled())
  }, [])

  useEffect(() => {
    if (isNotificationSupported()) {
      setNotificationPermission(getNotificationPermission())
    }
  }, [])

  const handleNotificationToggle = async () => {
    if (!isNotificationSupported()) return

    const newValue = !notificationSettings.enabled
    if (newValue && getNotificationPermission() !== 'granted') {
      const permission = await requestNotificationPermission()
      setNotificationPermission(permission)
      if (permission !== 'granted') {
        return
      }
    }
    const updated = updateNotificationSettings({ enabled: newValue })
    setNotificationSettings(updated)
  }

  const handleDndToggle = () => {
    const updated = updateNotificationSettings({ dndEnabled: !notificationSettings.dndEnabled })
    setNotificationSettings(updated)
  }

  const handleDndStartChange = (value: string) => {
    const updated = updateNotificationSettings({ dndStart: value })
    setNotificationSettings(updated)
  }

  const handleDndEndChange = (value: string) => {
    const updated = updateNotificationSettings({ dndEnd: value })
    setNotificationSettings(updated)
  }

  const handleIntervalChange = (value: number) => {
    const updated = updateNotificationSettings({ intervalMinutes: value })
    setNotificationSettings(updated)
  }

  const handleSoundToggle = () => {
    const newValue = !soundOn
    setSoundOn(newValue)
    setSoundEnabled(newValue)
  }
  const currentStageIdx = STAGE_THRESHOLDS.reduce((acc, t, i) => totalActionCount >= t.requiredCount ? i : acc, 0)
  const currentStage = STAGE_THRESHOLDS[currentStageIdx]
  const nextStage = STAGE_THRESHOLDS[currentStageIdx + 1]
  const achievementProgress = `${unlockedAchievements.length}/${ACHIEVEMENTS.length}`
  const typeInfo = PET_TYPE_INFO[petType]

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
            <button
              onClick={() => navigate('/pets')}
              className="w-full p-4 bg-white/60 rounded-2xl flex items-center justify-between hover:bg-white/80 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-purple-100 flex items-center justify-center">
                  <PawPrint className="w-5 h-5 text-purple-500" />
                </div>
                <div className="text-left">
                  <p className="font-bold text-gray-800">我的宠物</p>
                  <p className="text-xs text-gray-400">共 {pets.length} 只宠物</p>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-gray-400" />
            </button>

            <div className="flex items-center justify-between p-4 bg-white/60 rounded-2xl">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-peach-100 flex items-center justify-center">
                  <span className="text-xl">{typeInfo.emoji}</span>
                </div>
                <div>
                  <p className="text-sm text-gray-500">当前宠物昵称</p>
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
                <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center">
                  <span className="text-xl">🧬</span>
                </div>
                <div>
                  <p className="text-sm text-gray-500">进化阶段</p>
                  <p className="font-bold text-gray-800">{currentStage.name}</p>
                </div>
              </div>
              <div className="flex items-center gap-1 mb-2">
                {STAGE_THRESHOLDS.map((t, i) => (
                  <div key={t.stage} className="flex-1 flex flex-col items-center gap-1">
                    <div
                      className={`w-full h-2 rounded-full transition-all ${
                        i <= currentStageIdx
                          ? 'bg-gradient-to-r from-amber-400 to-orange-400'
                          : 'bg-gray-200'
                      }`}
                    />
                    <span className={`text-[10px] ${i <= currentStageIdx ? 'text-orange-500 font-medium' : 'text-gray-300'}`}>
                      {t.name}
                    </span>
                  </div>
                ))}
              </div>
              <div className="flex justify-between text-xs text-gray-400 mt-2">
                <span>累计互动 {totalActionCount} 次</span>
                <span>喂食 {totalFeedCount} / 玩耍 {totalPlayCount}</span>
              </div>
              {!nextStage && (
                <p className="text-xs text-amber-500 font-medium mt-1">✨ 已达最终形态！</p>
              )}
            </div>

            <button
              onClick={() => navigate('/achievements')}
              className="w-full p-4 bg-white/60 rounded-2xl flex items-center justify-between hover:bg-white/80 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center">
                  <Trophy className="w-5 h-5 text-amber-500" />
                </div>
                <div className="text-left">
                  <p className="font-bold text-gray-800">成就徽章</p>
                  <p className="text-xs text-gray-400">已解锁 {achievementProgress}</p>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-gray-400" />
            </button>

            <button
              onClick={() => navigate('/statistics')}
              className="w-full p-4 bg-white/60 rounded-2xl flex items-center justify-between hover:bg-white/80 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center">
                  <BarChart3 className="w-5 h-5 text-blue-500" />
                </div>
                <div className="text-left">
                  <p className="font-bold text-gray-800">数据统计</p>
                  <p className="text-xs text-gray-400">查看状态趋势与累计数据</p>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-gray-400" />
            </button>

            <div className="flex items-center justify-between p-4 bg-white/60 rounded-2xl">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${soundOn ? 'bg-mint-100' : 'bg-gray-100'}`}>
                  {soundOn ? (
                    <Volume2 className="w-5 h-5 text-mint-500" />
                  ) : (
                    <VolumeX className="w-5 h-5 text-gray-400" />
                  )}
                </div>
                <div>
                  <p className="text-sm font-bold text-gray-800">音效</p>
                  <p className="text-xs text-gray-400">{soundOn ? '已开启' : '已关闭'}</p>
                </div>
              </div>
              <button
                onClick={handleSoundToggle}
                className={`relative w-14 h-7 rounded-full transition-colors duration-300 ${soundOn ? 'bg-mint-400' : 'bg-gray-300'}`}
              >
                <div
                  className={`absolute top-1 w-5 h-5 bg-white rounded-full shadow-md transition-transform duration-300 ${soundOn ? 'translate-x-8' : 'translate-x-1'}`}
                />
              </button>
            </div>

            <div className="p-4 bg-white/60 rounded-2xl space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${notificationSettings.enabled ? 'bg-blue-100' : 'bg-gray-100'}`}>
                    {notificationSettings.enabled ? (
                      <Bell className="w-5 h-5 text-blue-500" />
                    ) : (
                      <BellOff className="w-5 h-5 text-gray-400" />
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-gray-800">桌面提醒</p>
                    <p className="text-xs text-gray-400">
                      {!isNotificationSupported()
                        ? '浏览器不支持'
                        : notificationPermission === 'denied'
                        ? '已被浏览器禁止'
                        : notificationSettings.enabled
                        ? `低于30%时提醒（间隔${notificationSettings.intervalMinutes}分钟）`
                        : '已关闭'}
                    </p>
                  </div>
                </div>
                <button
                  onClick={handleNotificationToggle}
                  disabled={!isNotificationSupported() || notificationPermission === 'denied'}
                  className={`relative w-14 h-7 rounded-full transition-colors duration-300 ${
                    notificationSettings.enabled ? 'bg-blue-400' : 'bg-gray-300'
                  } ${(!isNotificationSupported() || notificationPermission === 'denied') ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  <div
                    className={`absolute top-1 w-5 h-5 bg-white rounded-full shadow-md transition-transform duration-300 ${
                      notificationSettings.enabled ? 'translate-x-8' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              {notificationSettings.enabled && isNotificationSupported() && notificationPermission === 'granted' && (
                <>
                  <div className="pt-2 border-t border-gray-100">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-indigo-100 flex items-center justify-center">
                          <Clock className="w-5 h-5 text-indigo-500" />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-gray-800">免打扰时段</p>
                          <p className="text-xs text-gray-400">
                            {notificationSettings.dndEnabled
                              ? `${notificationSettings.dndStart} ~ ${notificationSettings.dndEnd}`
                              : '已关闭'}
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={handleDndToggle}
                        className={`relative w-14 h-7 rounded-full transition-colors duration-300 ${
                          notificationSettings.dndEnabled ? 'bg-indigo-400' : 'bg-gray-300'
                        }`}
                      >
                        <div
                          className={`absolute top-1 w-5 h-5 bg-white rounded-full shadow-md transition-transform duration-300 ${
                            notificationSettings.dndEnabled ? 'translate-x-8' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </div>

                    {notificationSettings.dndEnabled && (
                      <div className="flex items-center gap-3 ml-[52px]">
                        <div className="flex-1">
                          <label className="text-xs text-gray-500 mb-1 block">开始时间</label>
                          <select
                            value={notificationSettings.dndStart}
                            onChange={(e) => handleDndStartChange(e.target.value)}
                            className="w-full px-3 py-2 rounded-xl border border-gray-200 focus:border-indigo-400 focus:outline-none text-sm text-gray-700 bg-white"
                          >
                            {DND_TIME_OPTIONS.map((option) => (
                              <option key={option.value} value={option.value}>
                                {option.label}
                              </option>
                            ))}
                          </select>
                        </div>
                        <span className="text-gray-400 text-sm pt-5">至</span>
                        <div className="flex-1">
                          <label className="text-xs text-gray-500 mb-1 block">结束时间</label>
                          <select
                            value={notificationSettings.dndEnd}
                            onChange={(e) => handleDndEndChange(e.target.value)}
                            className="w-full px-3 py-2 rounded-xl border border-gray-200 focus:border-indigo-400 focus:outline-none text-sm text-gray-700 bg-white"
                          >
                            {DND_TIME_OPTIONS.map((option) => (
                              <option key={option.value} value={option.value}>
                                {option.label}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="pt-2 border-t border-gray-100">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center">
                        <Timer className="w-5 h-5 text-amber-500" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-gray-800">提醒间隔</p>
                        <p className="text-xs text-gray-400">避免频繁打扰</p>
                      </div>
                    </div>
                    <div className="ml-[52px]">
                      <select
                        value={notificationSettings.intervalMinutes}
                        onChange={(e) => handleIntervalChange(Number(e.target.value))}
                        className="w-full px-3 py-2 rounded-xl border border-gray-200 focus:border-amber-400 focus:outline-none text-sm text-gray-700 bg-white"
                      >
                        {INTERVAL_OPTIONS.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </>
              )}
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
