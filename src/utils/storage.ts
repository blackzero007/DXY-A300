export interface PetState {
  hunger: number
  happiness: number
  lastUpdateTime: number
  petName: string
}

const STORAGE_KEY = 'virtual-pet-state'

const DEFAULT_STATE: PetState = {
  hunger: 80,
  happiness: 80,
  lastUpdateTime: Date.now(),
  petName: '小团子',
}

export function loadPetState(): PetState {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) {
      const parsed = JSON.parse(saved) as PetState
      return { ...DEFAULT_STATE, ...parsed }
    }
  } catch {
    console.error('Failed to load pet state from localStorage')
  }
  return { ...DEFAULT_STATE }
}

export function savePetState(state: PetState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    console.error('Failed to save pet state to localStorage')
  }
}

export function calculateOfflineDecay(state: PetState): PetState {
  const now = Date.now()
  const elapsedSeconds = Math.floor((now - state.lastUpdateTime) / 1000)

  if (elapsedSeconds <= 0) {
    return { ...state, lastUpdateTime: now }
  }

  const hungerDecay = Math.floor(elapsedSeconds / 30)
  const happinessDecay = Math.floor(elapsedSeconds / 20)

  const newHunger = Math.max(0, state.hunger - hungerDecay)
  const newHappiness = Math.max(0, state.happiness - happinessDecay)

  return {
    ...state,
    hunger: newHunger,
    happiness: newHappiness,
    lastUpdateTime: now,
  }
}
