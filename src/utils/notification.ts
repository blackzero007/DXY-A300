import {
  loadNotificationSettings,
  saveNotificationSettings,
  loadNotificationState,
  saveNotificationState,
  type NotificationSettings,
} from '@/utils/storage'

export function isNotificationSupported(): boolean {
  return typeof window !== 'undefined' && 'Notification' in window
}

export async function requestNotificationPermission(): Promise<NotificationPermission> {
  if (!isNotificationSupported()) {
    return 'denied'
  }
  if (Notification.permission === 'granted' || Notification.permission === 'denied') {
    return Notification.permission
  }
  try {
    const permission = await Notification.requestPermission()
    return permission
  } catch {
    return Notification.permission
  }
}

export function getNotificationPermission(): NotificationPermission {
  if (!isNotificationSupported()) {
    return 'denied'
  }
  return Notification.permission
}

export function getNotificationSettings(): NotificationSettings {
  return loadNotificationSettings()
}

export function updateNotificationSettings(settings: Partial<NotificationSettings>): NotificationSettings {
  const current = loadNotificationSettings()
  const updated = { ...current, ...settings }
  saveNotificationSettings(updated)
  return updated
}

function parseTimeToMinutes(timeStr: string): number {
  const [hours, minutes] = timeStr.split(':').map(Number)
  return hours * 60 + minutes
}

function checkDndWithSettings(settings: NotificationSettings): boolean {
  if (!settings.dndEnabled) {
    return false
  }
  const now = new Date()
  const currentMinutes = now.getHours() * 60 + now.getMinutes()
  const startMinutes = parseTimeToMinutes(settings.dndStart)
  const endMinutes = parseTimeToMinutes(settings.dndEnd)

  if (startMinutes <= endMinutes) {
    return currentMinutes >= startMinutes && currentMinutes <= endMinutes
  } else {
    return currentMinutes >= startMinutes || currentMinutes <= endMinutes
  }
}

export function isInDndPeriod(): boolean {
  const settings = loadNotificationSettings()
  return checkDndWithSettings(settings)
}

export function canTriggerAlert(): boolean {
  const settings = loadNotificationSettings()
  if (!settings.enabled) return false
  if (checkDndWithSettings(settings)) return false
  return true
}

function canSendNotification(type: 'hunger' | 'happiness'): { canSend: boolean; settings: NotificationSettings } {
  const settings = loadNotificationSettings()

  if (!settings.enabled) {
    return { canSend: false, settings }
  }

  if (!isNotificationSupported()) {
    return { canSend: false, settings }
  }

  if (getNotificationPermission() !== 'granted') {
    return { canSend: false, settings }
  }

  if (checkDndWithSettings(settings)) {
    return { canSend: false, settings }
  }

  const state = loadNotificationState()
  const lastNotify = type === 'hunger' ? state.lastHungerNotify : state.lastHappinessNotify
  const now = Date.now()
  const intervalMs = settings.intervalMinutes * 60 * 1000

  if (now - lastNotify < intervalMs) {
    return { canSend: false, settings }
  }

  return { canSend: true, settings }
}

function updateLastNotifyTime(type: 'hunger' | 'happiness'): void {
  const state = loadNotificationState()
  const now = Date.now()
  if (type === 'hunger') {
    state.lastHungerNotify = now
  } else {
    state.lastHappinessNotify = now
  }
  saveNotificationState(state)
}

export function sendPetNotification(
  type: 'hunger' | 'happiness',
  petName: string,
  petEmoji: string,
  currentValue: number
): boolean {
  const { canSend } = canSendNotification(type)
  if (!canSend) {
    return false
  }

  let title = ''
  let body = ''

  if (type === 'hunger') {
    title = `${petName} 饿了 ${petEmoji}`
    body = `饱食度只有 ${currentValue}%，快来喂食吧~`
  } else {
    title = `${petName} 不开心 ${petEmoji}`
    body = `快乐度只有 ${currentValue}%，快来陪它玩吧~`
  }

  try {
    const notification = new Notification(title, {
      body,
      icon: '/favicon.svg',
      tag: `pet-${type}`,
      requireInteraction: false,
    })

    notification.onclick = () => {
      window.focus()
      notification.close()
    }

    updateLastNotifyTime(type)
    return true
  } catch (error) {
    console.error('Failed to send notification:', error)
    return false
  }
}

export function checkAndNotify(
  petName: string,
  petEmoji: string,
  hunger: number,
  happiness: number,
  threshold: number = 30
): { hungerNotified: boolean; happinessNotified: boolean } {
  let hungerNotified = false
  let happinessNotified = false

  if (hunger < threshold) {
    hungerNotified = sendPetNotification('hunger', petName, petEmoji, hunger)
  }

  if (happiness < threshold) {
    happinessNotified = sendPetNotification('happiness', petName, petEmoji, happiness)
  }

  return { hungerNotified, happinessNotified }
}

export const INTERVAL_OPTIONS: { value: number; label: string }[] = [
  { value: 5, label: '5 分钟' },
  { value: 10, label: '10 分钟' },
  { value: 15, label: '15 分钟' },
  { value: 30, label: '30 分钟' },
  { value: 60, label: '1 小时' },
  { value: 120, label: '2 小时' },
]

export const DND_TIME_OPTIONS: { value: string; label: string }[] = Array.from({ length: 24 }, (_, i) => ({
  value: `${String(i).padStart(2, '0')}:00`,
  label: `${String(i).padStart(2, '0')}:00`,
}))
