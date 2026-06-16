import { create } from 'zustand'
import { loadPetState, savePetState, calculateOfflineDecay, type PetState } from '@/utils/storage'

interface PetStore extends PetState {
  feed: () => void
  play: () => void
  decay: () => void
  init: () => void
}

export const usePetStore = create<PetStore>((set, get) => ({
  hunger: 80,
  happiness: 80,
  lastUpdateTime: Date.now(),
  petName: '小团子',

  init: () => {
    const loaded = loadPetState()
    const withDecay = calculateOfflineDecay(loaded)
    set(withDecay)
    savePetState({ ...withDecay, lastUpdateTime: Date.now() })
  },

  feed: () => {
    const state = get()
    const newHunger = Math.min(100, state.hunger + 15)
    const newState = {
      ...state,
      hunger: newHunger,
      lastUpdateTime: Date.now(),
    }
    set(newState)
    savePetState(newState)
  },

  play: () => {
    const state = get()
    const newHappiness = Math.min(100, state.happiness + 20)
    const newState = {
      ...state,
      happiness: newHappiness,
      lastUpdateTime: Date.now(),
    }
    set(newState)
    savePetState(newState)
  },

  decay: () => {
    const state = get()
    const now = Date.now()
    const elapsedSeconds = Math.floor((now - state.lastUpdateTime) / 1000)

    if (elapsedSeconds < 1) return

    const hungerDecay = Math.floor(elapsedSeconds / 30)
    const happinessDecay = Math.floor(elapsedSeconds / 20)

    if (hungerDecay === 0 && happinessDecay === 0) return

    const newHunger = Math.max(0, state.hunger - hungerDecay)
    const newHappiness = Math.max(0, state.happiness - happinessDecay)

    const remainderHunger = elapsedSeconds % 30
    const remainderHappiness = elapsedSeconds % 20

    const newLastUpdate = now - Math.min(remainderHunger * 1000, remainderHappiness * 1000)

    const newState = {
      ...state,
      hunger: newHunger,
      happiness: newHappiness,
      lastUpdateTime: newLastUpdate,
    }

    set(newState)
    savePetState(newState)
  },
}))
