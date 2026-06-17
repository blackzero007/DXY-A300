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
  type SkinColor,
  type Accessory,
  STAGE_THRESHOLDS,
} from '@/utils/storage'
import { useAchievementStore } from '@/store/useAchievementStore'
import { useTaskStore } from '@/store/useTaskStore'
import { useDiaryStore } from '@/store/useDiaryStore'
import type { AchievementCheckState } from '@/utils/achievements'

export interface StatusChange {
  id: string
  petId: string
  type: 'hunger' | 'happiness'
  amount: number
  timestamp: number
}

type FoodType = 'catfood' | 'can' | 'snack'
type PlayType = 'ball' | 'wand' | 'walk'

const FOOD_INFO: Record<FoodType, { name: string; amount: number }> = {
  catfood: { name: '猫粮', amount: 10 },
  can: { name: '罐头', amount: 20 },
  snack: { name: '零食', amount: 15 },
}

const PLAY_INFO: Record<PlayType, { name: string; amount: number }> = {
  ball: { name: '抛球', amount: 15 },
  wand: { name: '逗猫棒', amount: 20 },
  walk: { name: '散步', amount: 10 },
}

export { FOOD_INFO, PLAY_INFO }
export type { FoodType, PlayType }

interface PetStore extends MultiPetState {
  statusChanges: StatusChange[]
  feed: (foodType?: FoodType) => void
  play: (playType?: PlayType) => void
  decay: () => void
  init: () => void
  setPetName: (name: string) => void
  setSkinColor: (color: SkinColor) => void
  setAccessory: (accessory: Accessory) => void
  getStage: () => EvolutionStage
  getTotalActionCount: () => number
  getCurrentPet: () => PetState
  addPet: (petType: PetType) => PetState
  switchPet: (petId: string) => void
  onEvolution?: (newStage: EvolutionStage) => void
  setOnEvolution: (cb: ((stage: EvolutionStage) => void) | undefined) => void
  gameReward: (type: 'hunger' | 'happiness', amount: number) => void
  checkAchievements: () => void
  clearStatusChange: (id: string) => void
  _initialized: boolean
}

const _initialPetState = (() => {
  const loaded = loadPetState()
  const withDecay = calculateOfflineDecay(loaded)
  savePetState(withDecay)

  const now = Date.now()
  loaded.pets.forEach(loadedPet => {
    const updatedPet = withDecay.pets.find(p => p.id === loadedPet.id)
    if (!updatedPet) return

    const elapsedSeconds = Math.floor((now - loadedPet.lastUpdateTime) / 1000)
    if (elapsedSeconds > 60) {
      const hungerChange = updatedPet.hunger - loadedPet.hunger
      const happinessChange = updatedPet.happiness - loadedPet.happiness

      if (hungerChange !== 0 || happinessChange !== 0) {
        const hours = Math.floor(elapsedSeconds / 3600)
        const minutes = Math.floor((elapsedSeconds % 3600) / 60)
        let timeAgo = ''
        if (hours > 0) {
          timeAgo += `${hours}小时`
        }
        if (minutes > 0) {
          timeAgo += `${minutes}分钟`
        }
        if (!timeAgo) {
          timeAgo += `${elapsedSeconds}秒`
        }

        useDiaryStore.getState().recordEvent(
          loadedPet.id,
          'offline_return',
          `离线${timeAgo}后归来`,
          {
            hungerBefore: loadedPet.hunger,
            hungerAfter: updatedPet.hunger,
            hungerChange,
            happinessBefore: loadedPet.happiness,
            happinessAfter: updatedPet.happiness,
            happinessChange,
            elapsedSeconds,
          }
        )
      }
    }
  })

  return withDecay
})()

function generateStatusChangeId(): string {
  return `sc-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
}

export const usePetStore = create<PetStore>((set, get) => ({
  ..._initialPetState,
  statusChanges: [],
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

  feed: (foodType: FoodType = 'catfood') => {
    const state = get()
    const pet = getCurrentPet(state)
    const prevStage = computeStage(pet.totalFeedCount + pet.totalPlayCount)
    const amount = FOOD_INFO[foodType].amount
    const foodName = FOOD_INFO[foodType].name
    const newHunger = Math.min(100, pet.hunger + amount)
    const hungerChange = newHunger - pet.hunger
    const newTotalFeedCount = pet.totalFeedCount + 1
    const newPet = {
      ...pet,
      hunger: newHunger,
      lastUpdateTime: Date.now(),
      totalFeedCount: newTotalFeedCount,
    }
    const newPets = state.pets.map(p => p.id === pet.id ? newPet : p)
    const newStatusChange: StatusChange = {
      id: generateStatusChangeId(),
      petId: pet.id,
      type: 'hunger',
      amount: hungerChange,
      timestamp: Date.now(),
    }
    const newState = { ...state, pets: newPets, statusChanges: [...state.statusChanges, newStatusChange] }
    const newStage = computeStage(newTotalFeedCount + pet.totalPlayCount)
    set(newState)
    savePetState(newState)

    useDiaryStore.getState().recordEvent(
      pet.id,
      'feed',
      `享用了${foodName}`,
      {
        hungerBefore: pet.hunger,
        hungerAfter: newHunger,
        totalFeedCount: newTotalFeedCount,
        foodType,
        amount,
      }
    )

    if (newStage > prevStage) {
      const stageName = STAGE_THRESHOLDS[newStage].name
      useDiaryStore.getState().recordEvent(
        pet.id,
        'evolution',
        `进化到了${stageName}阶段`,
        {
          oldStage: prevStage,
          newStage,
          stageName,
          totalActionCount: newTotalFeedCount + pet.totalPlayCount,
        }
      )
      get().onEvolution?.(newStage)
    }
    useTaskStore.getState().updateProgress('feed', 1)
    get().checkAchievements()
  },

  play: (playType: PlayType = 'ball') => {
    const state = get()
    const pet = getCurrentPet(state)
    const prevStage = computeStage(pet.totalFeedCount + pet.totalPlayCount)
    const amount = PLAY_INFO[playType].amount
    const playName = PLAY_INFO[playType].name
    const newHappiness = Math.min(100, pet.happiness + amount)
    const happinessChange = newHappiness - pet.happiness
    const newTotalPlayCount = pet.totalPlayCount + 1
    const newPet = {
      ...pet,
      happiness: newHappiness,
      lastUpdateTime: Date.now(),
      totalPlayCount: newTotalPlayCount,
    }
    const newPets = state.pets.map(p => p.id === pet.id ? newPet : p)
    const newStatusChange: StatusChange = {
      id: generateStatusChangeId(),
      petId: pet.id,
      type: 'happiness',
      amount: happinessChange,
      timestamp: Date.now(),
    }
    const newState = { ...state, pets: newPets, statusChanges: [...state.statusChanges, newStatusChange] }
    const newStage = computeStage(pet.totalFeedCount + newTotalPlayCount)
    set(newState)
    savePetState(newState)

    useDiaryStore.getState().recordEvent(
      pet.id,
      'play',
      `${playName}玩得很开心`,
      {
        happinessBefore: pet.happiness,
        happinessAfter: newHappiness,
        totalPlayCount: newTotalPlayCount,
        playType,
        amount,
      }
    )

    if (newStage > prevStage) {
      const stageName = STAGE_THRESHOLDS[newStage].name
      useDiaryStore.getState().recordEvent(
        pet.id,
        'evolution',
        `进化到了${stageName}阶段`,
        {
          oldStage: prevStage,
          newStage,
          stageName,
          totalActionCount: pet.totalFeedCount + newTotalPlayCount,
        }
      )
      get().onEvolution?.(newStage)
    }
    useTaskStore.getState().updateProgress('play', 1)
    get().checkAchievements()
  },

  decay: () => {
    const state = get()
    const now = Date.now()
    let hasChanges = false
    const newStatusChanges: StatusChange[] = []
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
      if (hungerDecay > 0) {
        newStatusChanges.push({
          id: generateStatusChangeId(),
          petId: pet.id,
          type: 'hunger',
          amount: -hungerDecay,
          timestamp: Date.now(),
        })
      }
      if (happinessDecay > 0) {
        newStatusChanges.push({
          id: generateStatusChangeId(),
          petId: pet.id,
          type: 'happiness',
          amount: -happinessDecay,
          timestamp: Date.now(),
        })
      }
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
    const newState = { ...state, pets: newPets, statusChanges: [...state.statusChanges, ...newStatusChanges] }
    set(newState)
    savePetState(newState)
  },

  setPetName: (name: string) => {
    const state = get()
    const pet = getCurrentPet(state)
    const oldName = pet.petName
    const newPet = {
      ...pet,
      petName: name,
      hasNamed: true,
    }
    const newPets = state.pets.map(p => p.id === pet.id ? newPet : p)
    const newState = { ...state, pets: newPets }
    set(newState)
    savePetState(newState)

    useDiaryStore.getState().recordEvent(
      pet.id,
      'rename',
      pet.hasNamed ? `改名为"${name}"` : `被命名为"${name}"`,
      {
        oldName,
        newName: name,
        isFirstNaming: !pet.hasNamed,
      }
    )

    get().checkAchievements()
  },

  setSkinColor: (color: SkinColor) => {
    const state = get()
    const pet = getCurrentPet(state)
    const newPet = {
      ...pet,
      skinColor: color,
      lastUpdateTime: Date.now(),
    }
    const newPets = state.pets.map(p => p.id === pet.id ? newPet : p)
    const newState = { ...state, pets: newPets }
    set(newState)
    savePetState(newState)
  },

  setAccessory: (accessory: Accessory) => {
    const state = get()
    const pet = getCurrentPet(state)
    const newPet = {
      ...pet,
      accessory,
      lastUpdateTime: Date.now(),
    }
    const newPets = state.pets.map(p => p.id === pet.id ? newPet : p)
    const newState = { ...state, pets: newPets }
    set(newState)
    savePetState(newState)
  },

  gameReward: (type: 'hunger' | 'happiness', amount: number) => {
    const state = get()
    const pet = getCurrentPet(state)
    const prevStage = computeStage(pet.totalFeedCount + pet.totalPlayCount)
    const updates: Partial<PetState> = { lastUpdateTime: Date.now() }
    let actualChange = 0
    if (type === 'hunger') {
      const newHunger = Math.min(100, pet.hunger + amount)
      actualChange = newHunger - pet.hunger
      updates.hunger = newHunger
      updates.totalFeedCount = pet.totalFeedCount + 1
    } else {
      const newHappiness = Math.min(100, pet.happiness + amount)
      actualChange = newHappiness - pet.happiness
      updates.happiness = newHappiness
      updates.totalPlayCount = pet.totalPlayCount + 1
    }
    const newPet = { ...pet, ...updates }
    const newPets = state.pets.map(p => p.id === pet.id ? newPet : p)
    const newStatusChange: StatusChange = {
      id: generateStatusChangeId(),
      petId: pet.id,
      type,
      amount: actualChange,
      timestamp: Date.now(),
    }
    const newState = { ...state, pets: newPets, statusChanges: [...state.statusChanges, newStatusChange] }
    const newStage = computeStage(newPet.totalFeedCount + newPet.totalPlayCount)
    set(newState)
    savePetState(newState)

    useDiaryStore.getState().recordEvent(
      pet.id,
      type === 'hunger' ? 'feed' : 'play',
      type === 'hunger' ? `通过迷你游戏获得了${amount}饱食度` : `通过迷你游戏获得了${amount}快乐度`,
      {
        hungerBefore: pet.hunger,
        hungerAfter: newPet.hunger,
        happinessBefore: pet.happiness,
        happinessAfter: newPet.happiness,
        totalFeedCount: newPet.totalFeedCount,
        totalPlayCount: newPet.totalPlayCount,
      }
    )

    if (newStage > prevStage) {
      const stageName = STAGE_THRESHOLDS[newStage].name
      useDiaryStore.getState().recordEvent(
        pet.id,
        'evolution',
        `进化到了${stageName}阶段`,
        {
          oldStage: prevStage,
          newStage,
          stageName,
          totalActionCount: newPet.totalFeedCount + newPet.totalPlayCount,
        }
      )
      get().onEvolution?.(newStage)
    }

    if (type === 'hunger') {
      useTaskStore.getState().updateProgress('feed', 1)
    } else {
      useTaskStore.getState().updateProgress('play', 1)
    }
    get().checkAchievements()
  },

  clearStatusChange: (id: string) => {
    set({ statusChanges: get().statusChanges.filter(sc => sc.id !== id) })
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
