import { create } from 'zustand'
import { loadPetState, savePetState, calculateOfflineDecay, computeStage, type PetState, type EvolutionStage } from '@/utils/storage'
import { useAchievementStore } from '@/store/useAchievementStore'
import { useTaskStore } from '@/store/useTaskStore'
import type { AchievementCheckState } from '@/utils/achievements'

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
  checkAchievements: () => void
  _initialized: boolean
}

const _initialPetState = (() => {
  const loaded = loadPetState()
  const withDecay = calculateOfflineDecay(loaded)
  const state = { ...withDecay, lastUpdateTime: Date.now() }
  savePetState(state)
  return state
})()

export const usePetStore = create<PetStore>((set, get) => ({
  ..._initialPetState,
  onEvolution: undefined,
  _initialized: true,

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
    if (get()._initialized) return
    const loaded = loadPetState()
    const withDecay = calculateOfflineDecay(loaded)
    const state = { ...withDecay, lastUpdateTime: Date.now(), _initialized: true }
    set(state)
    savePetState(state)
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
    useTaskStore.getState().updateProgress('feed', 1)
    get().checkAchievements()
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
    useTaskStore.getState().updateProgress('play', 1)
    get().checkAchievements()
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
    get().checkAchievements()
  },

  checkAchievements: () => {
    const state = get()
    const checkState: AchievementCheckState = {
      totalFeedCount: state.totalFeedCount,
      totalPlayCount: state.totalPlayCount,
      hunger: state.hunger,
      happiness: state.happiness,
      hasNamed: state.hasNamed,
      evolutionStage: computeStage(state.totalFeedCount + state.totalPlayCount),
      consecutiveDays: 0,
      currentHour: new Date().getHours(),
    }
    useAchievementStore.getState().checkAndUnlockAchievements(checkState)
  },
}))
