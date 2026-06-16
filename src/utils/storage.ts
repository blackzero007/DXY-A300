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

export interface AchievementRecord {
  id: string
  unlockedAt: number
}

export interface AchievementState {
  unlockedAchievements: AchievementRecord[]
  lastActionDate: string
  consecutiveDays: number
}

const ACHIEVEMENT_STORAGE_KEY = 'virtual-pet-achievements'

const DEFAULT_ACHIEVEMENT_STATE: AchievementState = {
  unlockedAchievements: [],
  lastActionDate: '',
  consecutiveDays: 0,
}

export function loadAchievementState(): AchievementState {
  try {
    const saved = localStorage.getItem(ACHIEVEMENT_STORAGE_KEY)
    if (saved) {
      const parsed = JSON.parse(saved) as AchievementState
      return { ...DEFAULT_ACHIEVEMENT_STATE, ...parsed }
    }
  } catch {
    console.error('Failed to load achievement state from localStorage')
  }
  return { ...DEFAULT_ACHIEVEMENT_STATE }
}

export function saveAchievementState(state: AchievementState): void {
  try {
    localStorage.setItem(ACHIEVEMENT_STORAGE_KEY, JSON.stringify(state))
  } catch {
    console.error('Failed to save achievement state to localStorage')
  }
}

export function updateConsecutiveDays(state: AchievementState): AchievementState {
  const today = new Date().toDateString()
  const lastDate = state.lastActionDate

  if (!lastDate) {
    return { ...state, lastActionDate: today, consecutiveDays: 1 }
  }

  const todayDate = new Date(today)
  const lastActionDateObj = new Date(lastDate)

  const diffTime = todayDate.getTime() - lastActionDateObj.getTime()
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24))

  if (diffDays === 0) {
    return state
  } else if (diffDays === 1) {
    return { ...state, lastActionDate: today, consecutiveDays: state.consecutiveDays + 1 }
  } else {
    return { ...state, lastActionDate: today, consecutiveDays: 1 }
  }
}

export type TaskType = 'feed' | 'play' | 'checkin'

export interface DailyTask {
  id: string
  type: TaskType
  target: number
  progress: number
  reward: number
  completed: boolean
  claimed: boolean
  description: string
}

export interface TaskState {
  tasks: DailyTask[]
  lastTaskDate: string
  heartPoints: number
  lastCheckinDate: string
  consecutiveCheckinDays: number
  weeklyBonusClaimed: boolean
  lastWeeklyBonusDate: string
}

const TASK_STORAGE_KEY = 'virtual-pet-tasks'

const DEFAULT_TASK_STATE: TaskState = {
  tasks: [],
  lastTaskDate: '',
  heartPoints: 0,
  lastCheckinDate: '',
  consecutiveCheckinDays: 0,
  weeklyBonusClaimed: false,
  lastWeeklyBonusDate: '',
}

const TASK_TEMPLATES: Array<{
  type: TaskType
  minTarget: number
  maxTarget: number
  baseReward: number
  description: (target: number) => string
}> = [
  {
    type: 'feed',
    minTarget: 2,
    maxTarget: 5,
    baseReward: 10,
    description: (target) => `喂食${target}次`,
  },
  {
    type: 'play',
    minTarget: 2,
    maxTarget: 5,
    baseReward: 10,
    description: (target) => `陪玩${target}次`,
  },
  {
    type: 'checkin',
    minTarget: 1,
    maxTarget: 1,
    baseReward: 5,
    description: () => '每日签到',
  },
]

function getWeekKey(date: Date): string {
  const d = new Date(date)
  const day = d.getDay()
  const diff = d.getDate() - day + (day === 0 ? -6 : 1)
  const monday = new Date(d.setDate(diff))
  return monday.toDateString()
}

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

export function generateDailyTasks(): DailyTask[] {
  const shuffled = [...TASK_TEMPLATES].sort(() => Math.random() - 0.5)
  const selected = shuffled.slice(0, 3)

  return selected.map((template, index) => {
    const target = randomInt(template.minTarget, template.maxTarget)
    return {
      id: `task-${Date.now()}-${index}`,
      type: template.type,
      target,
      progress: 0,
      reward: template.baseReward * target,
      completed: false,
      claimed: false,
      description: template.description(target),
    }
  })
}

export function loadTaskState(): TaskState {
  try {
    const saved = localStorage.getItem(TASK_STORAGE_KEY)
    if (saved) {
      const parsed = JSON.parse(saved) as TaskState
      return { ...DEFAULT_TASK_STATE, ...parsed }
    }
  } catch {
    console.error('Failed to load task state from localStorage')
  }
  return { ...DEFAULT_TASK_STATE }
}

export function saveTaskState(state: TaskState): void {
  try {
    localStorage.setItem(TASK_STORAGE_KEY, JSON.stringify(state))
  } catch {
    console.error('Failed to save task state to localStorage')
  }
}

export function updateTaskProgress(state: TaskState, type: TaskType, amount: number = 1): TaskState {
  const updatedTasks = state.tasks.map((task) => {
    if (task.type === type && !task.completed) {
      const newProgress = Math.min(task.target, task.progress + amount)
      return {
        ...task,
        progress: newProgress,
        completed: newProgress >= task.target,
      }
    }
    return task
  })

  return { ...state, tasks: updatedTasks }
}

export function claimTaskReward(state: TaskState, taskId: string): TaskState {
  const task = state.tasks.find((t) => t.id === taskId)
  if (!task || !task.completed || task.claimed) {
    return state
  }

  const updatedTasks = state.tasks.map((t) =>
    t.id === taskId ? { ...t, claimed: true } : t
  )

  return {
    ...state,
    tasks: updatedTasks,
    heartPoints: state.heartPoints + task.reward,
  }
}

export function performCheckin(state: TaskState): TaskState {
  const today = new Date().toDateString()

  if (state.lastCheckinDate === today) {
    return state
  }

  const lastDate = state.lastCheckinDate
    ? new Date(state.lastCheckinDate)
    : null
  const todayDate = new Date(today)

  let consecutiveDays = 1
  if (lastDate) {
    const diffTime = todayDate.getTime() - lastDate.getTime()
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24))
    if (diffDays === 1) {
      consecutiveDays = state.consecutiveCheckinDays + 1
    }
  }

  const currentWeek = getWeekKey(new Date())
  const isNewWeek = state.lastWeeklyBonusDate !== currentWeek
  const weeklyBonusClaimed = isNewWeek ? false : state.weeklyBonusClaimed

  const updatedState = {
    ...state,
    lastCheckinDate: today,
    consecutiveCheckinDays: consecutiveDays,
    weeklyBonusClaimed,
    lastWeeklyBonusDate: isNewWeek ? '' : state.lastWeeklyBonusDate,
  }

  return updateTaskProgress(updatedState, 'checkin', 1)
}

export function canClaimWeeklyBonus(state: TaskState): boolean {
  if (state.weeklyBonusClaimed) return false
  if (state.consecutiveCheckinDays < 7) return false

  const currentWeek = getWeekKey(new Date())
  return state.lastWeeklyBonusDate !== currentWeek
}

export function claimWeeklyBonus(state: TaskState, bonusPoints: number = 50): TaskState {
  if (!canClaimWeeklyBonus(state)) {
    return state
  }

  const currentWeek = getWeekKey(new Date())

  return {
    ...state,
    heartPoints: state.heartPoints + bonusPoints,
    weeklyBonusClaimed: true,
    lastWeeklyBonusDate: currentWeek,
  }
}

export function refreshDailyTasksIfNeeded(state: TaskState): TaskState {
  const today = new Date().toDateString()

  if (state.lastTaskDate !== today) {
    const newTasks = generateDailyTasks()
    return {
      ...state,
      tasks: newTasks,
      lastTaskDate: today,
    }
  }

  return state
}
