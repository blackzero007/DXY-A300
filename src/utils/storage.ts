export type EvolutionStage = 0 | 1 | 2 | 3

export const STAGE_THRESHOLDS: { stage: EvolutionStage; requiredCount: number; name: string }[] = [
  { stage: 0, requiredCount: 0, name: '蛋' },
  { stage: 1, requiredCount: 5, name: '幼崽' },
  { stage: 2, requiredCount: 15, name: '成长期' },
  { stage: 3, requiredCount: 30, name: '完全体' },
]

export function computeStage(totalActionCount: number): EvolutionStage {
  let stage: EvolutionStage = 0
  for (const t of STAGE_THRESHOLDS) {
    if (totalActionCount >= t.requiredCount) {
      stage = t.stage
    }
  }
  return stage
}

export interface PetState {
  hunger: number
  happiness: number
  lastUpdateTime: number
  petName: string
  hungerAccum: number
  happinessAccum: number
  hasNamed: boolean
  totalFeedCount: number
  totalPlayCount: number
}

const STORAGE_KEY = 'virtual-pet-state'

const DEFAULT_STATE: PetState = {
  hunger: 80,
  happiness: 80,
  lastUpdateTime: Date.now(),
  petName: '小团子',
  hungerAccum: 0,
  happinessAccum: 0,
  hasNamed: false,
  totalFeedCount: 0,
  totalPlayCount: 0,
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

  const currentHungerAccum = (state.hungerAccum || 0) + elapsedSeconds
  const currentHappinessAccum = (state.happinessAccum || 0) + elapsedSeconds

  const hungerDecay = Math.floor(currentHungerAccum / 30)
  const happinessDecay = Math.floor(currentHappinessAccum / 20)

  const newHunger = Math.max(0, state.hunger - hungerDecay)
  const newHappiness = Math.max(0, state.happiness - happinessDecay)

  const newHungerAccum = currentHungerAccum % 30
  const newHappinessAccum = currentHappinessAccum % 20

  return {
    ...state,
    hunger: newHunger,
    happiness: newHappiness,
    hungerAccum: newHungerAccum,
    happinessAccum: newHappinessAccum,
    lastUpdateTime: now,
  }
}
