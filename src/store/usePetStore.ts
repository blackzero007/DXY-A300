import { create } from 'zustand'
import {
  loadPetState,
  savePetState,
  calculateOfflineDecay,
  computeStage,
  createDefaultPet,
  getCurrentPet,
  type PetState,
  type EvolutionStage,
  type MultiPetState,
  type PetType,
} from '@/utils/storage'
import { useAchievementStore } from '@/store/useAchievementStore'
import { useTaskStore } from '@/store/useTaskStore'
import type { AchievementCheckState } from '@/utils/achievements'

interface PetStore extends MultiPetState {
  feed: () => void
  play: () => void
  decay: () => void
  init: () => void
  setPetName: (name: string) => void
  getStage: () => EvolutionStage
  getTotalActionCount: () => number
  getCurrentPet: () => PetState
  addPet: (petType: PetType) => PetState
  switchPet: (petId: string) => void
  onEvolution?: (newStage: EvolutionStage) => void
  setOnEvolution: (cb: ((stage: EvolutionStage) => void) | undefined) => void
  checkAchievements: () => void
  _initialized: boolean
}

const _initialPetState = (() => {
  const loaded = loadPetState()
  const withDecay = calculateOfflineDecay(loaded)
  savePetState(withDecay)
  return withDecay
})()

export const usePetStore = create<PetStore>((set, get) => ({
  ..._initialPetState,
  onEvolution: undefined,
  _initialized: true,

  setOnEvolution: (cb) => {
    get().onEvolution = cb
  },

  getCurrentPet: () => {
    return getCurrentPet(get())
  },

  getStage: () => {
    const pet = getCurrentPet(get())
    return computeStage(pet.totalFeedCount + pet.totalPlayCount)
  },

  getTotalActionCount: () => {
    const pet = getCurrentPet(get())
    return pet.totalFeedCount + pet.totalPlayCount
  },

  init: () => {
    if (get()._initialized) return
    const loaded = loadPetState()
    const withDecay = calculateOfflineDecay(loaded)
    set({ ...withDecay, _initialized: true })
    savePetState(withDecay)
  },

  addPet: (petType: PetType) => {
    const state = get()
    const newPet = createDefaultPet(petType)
    const newState = {
      ...state,
      pets: [...state.pets, newPet],
    }
    set(newState)
    savePetState(newState)
    return newPet
  },

  switchPet: (petId: string) => {
    const state = get()
    if (state.pets.find(p => p.id === petId)) {
      const newState = { ...state, currentPetId: petId }
      set(newState)
      savePetState(newState)
    }
  },

  feed: () => {
    const state = get()
    const pet = getCurrentPet(state)
    const prevStage = computeStage(pet.totalFeedCount + pet.totalPlayCount)
    const newHunger = Math.min(100, pet.hunger + 15)
    const newTotalFeedCount = pet.totalFeedCount + 1
    const newPet = {
      ...pet,
      hunger: newHunger,
      lastUpdateTime: Date.now(),
      totalFeedCount: newTotalFeedCount,
    }
    const newPets = state.pets.map(p => p.id === pet.id ? newPet : p)
    const newState = { ...state, pets: newPets }
    const newStage = computeStage(newTotalFeedCount + pet.totalPlayCount)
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
    const pet = getCurrentPet(state)
    const prevStage = computeStage(pet.totalFeedCount + pet.totalPlayCount)
    const newHappiness = Math.min(100, pet.happiness + 20)
    const newTotalPlayCount = pet.totalPlayCount + 1
    const newPet = {
      ...pet,
      happiness: newHappiness,
      lastUpdateTime: Date.now(),
      totalPlayCount: newTotalPlayCount,
    }
    const newPets = state.pets.map(p => p.id === pet.id ? newPet : p)
    const newState = { ...state, pets: newPets }
    const newStage = computeStage(pet.totalFeedCount + newTotalPlayCount)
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
    let hasChanges = false
    const newPets = state.pets.map(pet => {
      const elapsedSeconds = Math.floor((now - pet.lastUpdateTime) / 1000)
      if (elapsedSeconds < 1) return pet
      hasChanges = true
      const currentHungerAccum = (pet.hungerAccum || 0) + elapsedSeconds
      const currentHappinessAccum = (pet.happinessAccum || 0) + elapsedSeconds
      const hungerDecay = Math.floor(currentHungerAccum / 30)
      const happinessDecay = Math.floor(currentHappinessAccum / 20)
      if (hungerDecay === 0 && happinessDecay === 0) {
        return {
          ...pet,
          hungerAccum: currentHungerAccum,
          happinessAccum: currentHappinessAccum,
          lastUpdateTime: now,
        }
      }
      const newHunger = Math.max(0, pet.hunger - hungerDecay)
      const newHappiness = Math.max(0, pet.happiness - happinessDecay)
      const newHungerAccum = currentHungerAccum % 30
      const newHappinessAccum = currentHappinessAccum % 20
      return {
        ...pet,
        hunger: newHunger,
        happiness: newHappiness,
        hungerAccum: newHungerAccum,
        happinessAccum: newHappinessAccum,
        lastUpdateTime: now,
      }
    })
    if (!hasChanges) return
    const newState = { ...state, pets: newPets }
    set(newState)
    savePetState(newState)
  },

  setPetName: (name: string) => {
    const state = get()
    const pet = getCurrentPet(state)
    const newPet = {
      ...pet,
      petName: name,
      hasNamed: true,
    }
    const newPets = state.pets.map(p => p.id === pet.id ? newPet : p)
    const newState = { ...state, pets: newPets }
    set(newState)
    savePetState(newState)
    get().checkAchievements()
  },

  checkAchievements: () => {
    const pet = getCurrentPet(get())
    const checkState: AchievementCheckState = {
      totalFeedCount: pet.totalFeedCount,
      totalPlayCount: pet.totalPlayCount,
      hunger: pet.hunger,
      happiness: pet.happiness,
      hasNamed: pet.hasNamed,
      evolutionStage: computeStage(pet.totalFeedCount + pet.totalPlayCount),
      consecutiveDays: 0,
      currentHour: new Date().getHours(),
    }
    useAchievementStore.getState().checkAndUnlockAchievements(checkState)
  },
}))
