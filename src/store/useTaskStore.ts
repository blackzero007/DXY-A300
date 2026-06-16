import { create } from 'zustand'
import {
  loadTaskState,
  saveTaskState,
  updateTaskProgress,
  claimTaskReward,
  performCheckin,
  canClaimWeeklyBonus,
  claimWeeklyBonus,
  refreshDailyTasksIfNeeded,
  type TaskState,
  type TaskType,
  type DailyTask,
} from '@/utils/storage'

interface TaskStore extends TaskState {
  init: () => void
  updateProgress: (type: TaskType, amount?: number) => void
  claimReward: (taskId: string) => void
  checkin: () => void
  getCanClaimWeeklyBonus: () => boolean
  claimWeekly: () => void
  refreshTasks: () => void
  getUncompletedCount: () => number
}

const _initialTaskState = (() => {
  const loaded = loadTaskState()
  const refreshed = refreshDailyTasksIfNeeded(loaded)
  saveTaskState(refreshed)
  return refreshed
})()

export const useTaskStore = create<TaskStore>((set, get) => ({
  ..._initialTaskState,

  init: () => {
    const loaded = loadTaskState()
    const refreshed = refreshDailyTasksIfNeeded(loaded)
    set(refreshed)
    saveTaskState(refreshed)
  },

  updateProgress: (type: TaskType, amount: number = 1) => {
    const state = get()
    const updated = updateTaskProgress(state, type, amount)
    set(updated)
    saveTaskState(updated)
  },

  claimReward: (taskId: string) => {
    const state = get()
    const updated = claimTaskReward(state, taskId)
    set(updated)
    saveTaskState(updated)
  },

  checkin: () => {
    const state = get()
    const updated = performCheckin(state)
    set(updated)
    saveTaskState(updated)
  },

  getCanClaimWeeklyBonus: () => {
    return canClaimWeeklyBonus(get())
  },

  claimWeekly: () => {
    const state = get()
    const updated = claimWeeklyBonus(state)
    set(updated)
    saveTaskState(updated)
  },

  refreshTasks: () => {
    const state = get()
    const refreshed = refreshDailyTasksIfNeeded(state)
    set(refreshed)
    saveTaskState(refreshed)
  },

  getUncompletedCount: () => {
    const state = get()
    return state.tasks.filter((t) => !t.claimed).length
  },
}))
