import { create } from 'zustand'
import { loadPetState, savePetState, calculateOfflineDecay, computeStage, type PetState, type EvolutionStage } from '@/utils/storage'

interface PetStore extends PetState {
  feed: () => void
  play: () => void
  decay: () => void
  init: () => void
  setPetName: (name: string) => void
  getStage: () => EvolutionStage
  getTotalActionCount: () => number
  onEvolution?: (newStage: EvolutionStage) => void
  setOnEvolution: (cb: ((stage: EvolutionStage) => void) | undefined) => void
}

export const usePetStore = create<PetStore>((set, get) => ({
  hunger: 80,
  happiness: 80,
  lastUpdateTime: Date.now(),
  petName: '小团子',
  hungerAccum: 0,
  happinessAccum: 0,
  hasNamed: false,
  totalFeedCount: 0,
  totalPlayCount: 0,
  onEvolution: undefined,

  setOnEvolution: (cb) => {
    get().onEvolution = cb
  },

  getStage: () => {
    const state = get()
    return computeStage(state.totalFeedCount + state.totalPlayCount)
  },

  getTotalActionCount: () => {
    const state = get()
    return state.totalFeedCount + state.totalPlayCount
  },

  init: () => {
    const loaded = loadPetState()
    const withDecay = calculateOfflineDecay(loaded)
    set(withDecay)
    savePetState({ ...withDecay, lastUpdateTime: Date.now() })
  },

  feed: () => {
    const state = get()
    const prevStage = computeStage(state.totalFeedCount + state.totalPlayCount)
    const newHunger = Math.min(100, state.hunger + 15)
    const newTotalFeedCount = state.totalFeedCount + 1
    const newState = {
      ...state,
      hunger: newHunger,
      lastUpdateTime: Date.now(),
      totalFeedCount: newTotalFeedCount,
    }
    const newStage = computeStage(newTotalFeedCount + state.totalPlayCount)
    set(newState)
    savePetState(newState)
    if (newStage > prevStage) {
      get().onEvolution?.(newStage)
    }
  },

  play: () => {
    const state = get()
    const prevStage = computeStage(state.totalFeedCount + state.totalPlayCount)
    const newHappiness = Math.min(100, state.happiness + 20)
    const newTotalPlayCount = state.totalPlayCount + 1
    const newState = {
      ...state,
      happiness: newHappiness,
      lastUpdateTime: Date.now(),
      totalPlayCount: newTotalPlayCount,
    }
    const newStage = computeStage(state.totalFeedCount + newTotalPlayCount)
    set(newState)
    savePetState(newState)
    if (newStage > prevStage) {
      get().onEvolution?.(newStage)
    }
  },

  decay: () => {
    const state = get()
    const now = Date.now()
    const elapsedSeconds = Math.floor((now - state.lastUpdateTime) / 1000)

    if (elapsedSeconds < 1) return

    const currentHungerAccum = (state.hungerAccum || 0) + elapsedSeconds
    const currentHappinessAccum = (state.happinessAccum || 0) + elapsedSeconds

    const hungerDecay = Math.floor(currentHungerAccum / 30)
    const happinessDecay = Math.floor(currentHappinessAccum / 20)

    if (hungerDecay === 0 && happinessDecay === 0) {
      const newState = {
        ...state,
        hungerAccum: currentHungerAccum,
        happinessAccum: currentHappinessAccum,
        lastUpdateTime: now,
      }
      set(newState)
      return
    }

    const newHunger = Math.max(0, state.hunger - hungerDecay)
    const newHappiness = Math.max(0, state.happiness - happinessDecay)

    const newHungerAccum = currentHungerAccum % 30
    const newHappinessAccum = currentHappinessAccum % 20

    const newState = {
      ...state,
      hunger: newHunger,
      happiness: newHappiness,
      hungerAccum: newHungerAccum,
      happinessAccum: newHappinessAccum,
      lastUpdateTime: now,
    }

    set(newState)
    savePetState(newState)
  },

  setPetName: (name: string) => {
    const state = get()
    const newState = {
      ...state,
      petName: name,
      hasNamed: true,
    }
    set(newState)
    savePetState(newState)
  },
}))
