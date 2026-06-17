import { create } from 'zustand'
import {
  loadDiaryState,
  saveDiaryState,
  addDiaryEvent,
  getEventsByDate,
  getAvailableDates,
  getEventsByPetId,
  type DiaryState,
  type DiaryEvent,
  type DiaryEventType,
} from '@/utils/storage'

interface DiaryStore extends DiaryState {
  init: () => void
  recordEvent: (
    petId: string,
    type: DiaryEventType,
    description: string,
    details?: Record<string, unknown>
  ) => void
  getEventsByDate: (date: Date) => DiaryEvent[]
  getAvailableDates: () => Date[]
  getEventsByPetId: (petId: string) => DiaryEvent[]
  _initialized: boolean
}

const _initialDiaryState = loadDiaryState()

export const useDiaryStore = create<DiaryStore>((set, get) => ({
  ..._initialDiaryState,
  _initialized: true,

  init: () => {
    if (get()._initialized) return
    const loaded = loadDiaryState()
    set({ ...loaded, _initialized: true })
  },

  recordEvent: (petId, type, description, details) => {
    const state = get()
    const newState = addDiaryEvent(state, {
      petId,
      type,
      timestamp: Date.now(),
      description,
      details,
    })
    set(newState)
    saveDiaryState(newState)
  },

  getEventsByDate: (date) => {
    return getEventsByDate(get(), date)
  },

  getAvailableDates: () => {
    return getAvailableDates(get())
  },

  getEventsByPetId: (petId) => {
    return getEventsByPetId(get(), petId)
  },
}))
