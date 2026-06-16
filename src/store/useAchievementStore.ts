import { create } from 'zustand'
import {
  loadAchievementState,
  saveAchievementState,
  updateConsecutiveDays,
  type AchievementState,
  type AchievementRecord,
} from '@/utils/storage'
import {
  checkAchievements,
  type Achievement,
  type AchievementCheckState,
} from '@/utils/achievements'

interface AchievementStore extends AchievementState {
  init: () => void
  unlockAchievement: (achievementId: string) => void
  checkAndUnlockAchievements: (checkState: AchievementCheckState) => Achievement[]
  onAchievementUnlock?: (achievement: Achievement) => void
  setOnAchievementUnlock: (cb: ((achievement: Achievement) => void) | undefined) => void
}

const _initialAchievementState = loadAchievementState()

export const useAchievementStore = create<AchievementStore>((set, get) => ({
  ..._initialAchievementState,
  onAchievementUnlock: undefined,

  setOnAchievementUnlock: (cb) => {
    get().onAchievementUnlock = cb
  },

  init: () => {
    const loaded = loadAchievementState()
    set(loaded)
  },

  unlockAchievement: (achievementId: string) => {
    const state = get()
    if (state.unlockedAchievements.some((a) => a.id === achievementId)) {
      return
    }

    const newRecord: AchievementRecord = {
      id: achievementId,
      unlockedAt: Date.now(),
    }

    const newState = {
      ...state,
      unlockedAchievements: [...state.unlockedAchievements, newRecord],
    }

    set(newState)
    saveAchievementState(newState)
  },

  checkAndUnlockAchievements: (checkState: AchievementCheckState) => {
    const state = get()
    const updatedState = updateConsecutiveDays(state)

    if (updatedState !== state) {
      set(updatedState)
      saveAchievementState(updatedState)
    }

    const fullCheckState: AchievementCheckState = {
      ...checkState,
      consecutiveDays: updatedState.consecutiveDays,
      currentHour: new Date().getHours(),
    }

    const unlockedIds = updatedState.unlockedAchievements.map((a) => a.id)
    const newlyUnlocked = checkAchievements(fullCheckState, unlockedIds)

    const newRecords = newlyUnlocked.map(
      (a) =>
        ({
          id: a.id,
          unlockedAt: Date.now(),
        } as AchievementRecord)
    )

    if (newRecords.length > 0) {
      const finalState = {
        ...updatedState,
        unlockedAchievements: [...updatedState.unlockedAchievements, ...newRecords],
      }
      set(finalState)
      saveAchievementState(finalState)

      newlyUnlocked.forEach((achievement) => {
        get().onAchievementUnlock?.(achievement)
      })
    }

    return newlyUnlocked
  },
}))
