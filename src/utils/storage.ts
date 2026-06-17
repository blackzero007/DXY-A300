export type PetType = 'cat' | 'dog' | 'rabbit'
export type SkinColor = 'orange' | 'white' | 'black' | 'calico'
export type Accessory = 'hat' | 'glasses' | 'scarf' | 'bow' | null

export const PET_TYPE_INFO: Record<PetType, { name: string; emoji: string; defaultName: string }> = {
  cat: { name: '猫咪', emoji: '🐱', defaultName: '小团子' },
  dog: { name: '狗狗', emoji: '🐶', defaultName: '小旺财' },
  rabbit: { name: '兔子', emoji: '🐰', defaultName: '小萝卜' },
}

export const SKIN_COLOR_INFO: Record<SkinColor, { name: string; color: string; filter: string }> = {
  orange: { name: '橘猫', color: '#F59E0B', filter: 'none' },
  white: { name: '白猫', color: '#F9FAFB', filter: 'brightness(1.8) saturate(0.3)' },
  black: { name: '黑猫', color: '#1F2937', filter: 'brightness(0.4) saturate(1.2)' },
  calico: { name: '花猫', color: '#D97706', filter: 'hue-rotate(-10deg) saturate(1.1)' },
}

export const ACCESSORY_INFO: Record<NonNullable<Accessory>, { name: string; emoji: string; position: string }> = {
  hat: { name: '帽子', emoji: '🎩', position: 'top' },
  glasses: { name: '眼镜', emoji: '👓', position: 'face' },
  scarf: { name: '围巾', emoji: '🧣', position: 'neck' },
  bow: { name: '蝴蝶结', emoji: '🎀', position: 'head' },
}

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
  id: string
  petType: PetType
  skinColor: SkinColor
  accessory: Accessory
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

export interface MultiPetState {
  pets: PetState[]
  currentPetId: string
}

const STORAGE_KEY = 'virtual-pet-state'

function generatePetId(): string {
  return `pet-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
}

export function createDefaultPet(petType: PetType): PetState {
  const info = PET_TYPE_INFO[petType]
  return {
    id: generatePetId(),
    petType,
    skinColor: 'orange',
    accessory: null,
    hunger: 80,
    happiness: 80,
    lastUpdateTime: Date.now(),
    petName: info.defaultName,
    hungerAccum: 0,
    happinessAccum: 0,
    hasNamed: false,
    totalFeedCount: 0,
    totalPlayCount: 0,
  }
}

const DEFAULT_MULTI_PET_STATE: MultiPetState = (() => {
  const defaultPet = createDefaultPet('cat')
  return {
    pets: [defaultPet],
    currentPetId: defaultPet.id,
  }
})()

export function loadPetState(): MultiPetState {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) {
      const parsed = JSON.parse(saved)
      if ('pets' in parsed && 'currentPetId' in parsed) {
        const state = parsed as MultiPetState
        state.pets = state.pets.map(pet => ({
          ...createDefaultPet(pet.petType || 'cat'),
          ...pet,
        }))
        if (state.pets.length === 0) {
          return { ...DEFAULT_MULTI_PET_STATE }
        }
        if (!state.pets.find(p => p.id === state.currentPetId)) {
          state.currentPetId = state.pets[0].id
        }
        return state
      } else {
        const legacyPet = { ...createDefaultPet('cat'), ...parsed } as PetState
        return {
          pets: [legacyPet],
          currentPetId: legacyPet.id,
        }
      }
    }
  } catch {
    console.error('Failed to load pet state from localStorage')
  }
  return { ...DEFAULT_MULTI_PET_STATE, pets: [{ ...DEFAULT_MULTI_PET_STATE.pets[0] }] }
}

export function savePetState(state: MultiPetState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    console.error('Failed to save pet state to localStorage')
  }
}

export function calculateOfflineDecay(state: MultiPetState): MultiPetState {
  const now = Date.now()
  const updatedPets = state.pets.map(pet => {
    const elapsedSeconds = Math.floor((now - pet.lastUpdateTime) / 1000)
    if (elapsedSeconds <= 0) {
      return { ...pet, lastUpdateTime: now }
    }
    const currentHungerAccum = (pet.hungerAccum || 0) + elapsedSeconds
    const currentHappinessAccum = (pet.happinessAccum || 0) + elapsedSeconds
    const hungerDecay = Math.floor(currentHungerAccum / 30)
    const happinessDecay = Math.floor(currentHappinessAccum / 20)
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
  return { ...state, pets: updatedPets }
}

export function getCurrentPet(state: MultiPetState): PetState {
  return state.pets.find(p => p.id === state.currentPetId) || state.pets[0]
}

export interface AchievementRecord {
  id: string
  unlockedAt: number
}

export interface AchievementState {
  unlockedAchievements: AchievementRecord[]
  lastActionDate: string
  consecutiveDays: number
  maxConsecutiveDays: number
}

const ACHIEVEMENT_STORAGE_KEY = 'virtual-pet-achievements'

const DEFAULT_ACHIEVEMENT_STATE: AchievementState = {
  unlockedAchievements: [],
  lastActionDate: '',
  consecutiveDays: 0,
  maxConsecutiveDays: 0,
}

export function loadAchievementState(): AchievementState {
  try {
    const saved = localStorage.getItem(ACHIEVEMENT_STORAGE_KEY)
    if (saved) {
      const parsed = JSON.parse(saved) as AchievementState
      const state = { ...DEFAULT_ACHIEVEMENT_STATE, ...parsed }
      if (state.consecutiveDays > state.maxConsecutiveDays) {
        state.maxConsecutiveDays = state.consecutiveDays
      }
      return state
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

  let newConsecutiveDays = state.consecutiveDays

  if (!lastDate) {
    newConsecutiveDays = 1
  } else {
    const todayDate = new Date(today)
    const lastActionDateObj = new Date(lastDate)

    const diffTime = todayDate.getTime() - lastActionDateObj.getTime()
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24))

    if (diffDays === 0) {
      return state
    } else if (diffDays === 1) {
      newConsecutiveDays = state.consecutiveDays + 1
    } else {
      newConsecutiveDays = 1
    }
  }

  const newMaxConsecutiveDays = Math.max(state.maxConsecutiveDays, newConsecutiveDays)

  return {
    ...state,
    lastActionDate: today,
    consecutiveDays: newConsecutiveDays,
    maxConsecutiveDays: newMaxConsecutiveDays,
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

export type DiaryEventType = 'feed' | 'play' | 'evolution' | 'offline_return' | 'rename'

export interface DiaryEvent {
  id: string
  petId: string
  type: DiaryEventType
  timestamp: number
  description: string
  details?: Record<string, unknown>
}

export interface DiaryState {
  events: DiaryEvent[]
}

const DIARY_STORAGE_KEY = 'virtual-pet-diary'

const DEFAULT_DIARY_STATE: DiaryState = {
  events: [],
}

export function loadDiaryState(): DiaryState {
  try {
    const saved = localStorage.getItem(DIARY_STORAGE_KEY)
    if (saved) {
      const parsed = JSON.parse(saved) as DiaryState
      return { ...DEFAULT_DIARY_STATE, ...parsed }
    }
  } catch {
    console.error('Failed to load diary state from localStorage')
  }
  return { ...DEFAULT_DIARY_STATE }
}

export function saveDiaryState(state: DiaryState): void {
  try {
    localStorage.setItem(DIARY_STORAGE_KEY, JSON.stringify(state))
  } catch {
    console.error('Failed to save diary state to localStorage')
  }
}

export function addDiaryEvent(state: DiaryState, event: Omit<DiaryEvent, 'id'>): DiaryState {
  const newEvent: DiaryEvent = {
    ...event,
    id: `diary-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
  }
  return {
    ...state,
    events: [newEvent, ...state.events],
  }
}

export function getEventsByDate(state: DiaryState, date: Date): DiaryEvent[] {
  const dateStr = date.toDateString()
  return state.events.filter((event) => new Date(event.timestamp).toDateString() === dateStr)
}

export function getAvailableDates(state: DiaryState): Date[] {
  const dateSet = new Set<string>()
  state.events.forEach((event) => {
    dateSet.add(new Date(event.timestamp).toDateString())
  })
  return Array.from(dateSet)
    .map((dateStr) => new Date(dateStr))
    .sort((a, b) => b.getTime() - a.getTime())
}

export function getEventsByPetId(state: DiaryState, petId: string): DiaryEvent[] {
  return state.events.filter((event) => event.petId === petId)
}

export interface SoundSettings {
  enabled: boolean
}

const SOUND_SETTINGS_KEY = 'virtual-pet-sound-settings'

const DEFAULT_SOUND_SETTINGS: SoundSettings = {
  enabled: true,
}

export function loadSoundSettings(): SoundSettings {
  try {
    const saved = localStorage.getItem(SOUND_SETTINGS_KEY)
    if (saved) {
      const parsed = JSON.parse(saved) as SoundSettings
      return { ...DEFAULT_SOUND_SETTINGS, ...parsed }
    }
  } catch {
    console.error('Failed to load sound settings from localStorage')
  }
  return { ...DEFAULT_SOUND_SETTINGS }
}

export function saveSoundSettings(settings: SoundSettings): void {
  try {
    localStorage.setItem(SOUND_SETTINGS_KEY, JSON.stringify(settings))
  } catch {
    console.error('Failed to save sound settings to localStorage')
  }
}

export interface NotificationSettings {
  enabled: boolean
  dndEnabled: boolean
  dndStart: string
  dndEnd: string
  intervalMinutes: number
}

export interface NotificationState {
  lastHungerNotify: number
  lastHappinessNotify: number
}

const NOTIFICATION_SETTINGS_KEY = 'virtual-pet-notification-settings'
const NOTIFICATION_STATE_KEY = 'virtual-pet-notification-state'

const DEFAULT_NOTIFICATION_SETTINGS: NotificationSettings = {
  enabled: false,
  dndEnabled: false,
  dndStart: '22:00',
  dndEnd: '08:00',
  intervalMinutes: 30,
}

const DEFAULT_NOTIFICATION_STATE: NotificationState = {
  lastHungerNotify: 0,
  lastHappinessNotify: 0,
}

export function loadNotificationSettings(): NotificationSettings {
  try {
    const saved = localStorage.getItem(NOTIFICATION_SETTINGS_KEY)
    if (saved) {
      const parsed = JSON.parse(saved) as NotificationSettings
      return { ...DEFAULT_NOTIFICATION_SETTINGS, ...parsed }
    }
  } catch {
    console.error('Failed to load notification settings from localStorage')
  }
  return { ...DEFAULT_NOTIFICATION_SETTINGS }
}

export function saveNotificationSettings(settings: NotificationSettings): void {
  try {
    localStorage.setItem(NOTIFICATION_SETTINGS_KEY, JSON.stringify(settings))
  } catch {
    console.error('Failed to save notification settings to localStorage')
  }
}

export function loadNotificationState(): NotificationState {
  try {
    const saved = localStorage.getItem(NOTIFICATION_STATE_KEY)
    if (saved) {
      const parsed = JSON.parse(saved) as NotificationState
      return { ...DEFAULT_NOTIFICATION_STATE, ...parsed }
    }
  } catch {
    console.error('Failed to load notification state from localStorage')
  }
  return { ...DEFAULT_NOTIFICATION_STATE }
}

export function saveNotificationState(state: NotificationState): void {
  try {
    localStorage.setItem(NOTIFICATION_STATE_KEY, JSON.stringify(state))
  } catch {
    console.error('Failed to save notification state to localStorage')
  }
}
