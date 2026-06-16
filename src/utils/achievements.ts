export interface Achievement {
  id: string
  name: string
  description: string
  icon: string
  rarity: 'common' | 'rare' | 'epic' | 'legendary'
  category: 'first' | 'count' | 'streak' | 'special' | 'evolution'
  condition: (state: AchievementCheckState) => boolean
  progress?: (state: AchievementCheckState) => { current: number; total: number }
}

export interface AchievementCheckState {
  totalFeedCount: number
  totalPlayCount: number
  hunger: number
  happiness: number
  hasNamed: boolean
  evolutionStage: number
  lastActionDate?: string
  consecutiveDays: number
  currentHour: number
}

export interface AchievementProgress {
  unlocked: boolean
  unlockedAt?: number
  current: number
  total: number
}

export const RARITY_COLORS = {
  common: { bg: 'bg-gray-100', border: 'border-gray-300', text: 'text-gray-600', glow: '' },
  rare: { bg: 'bg-blue-50', border: 'border-blue-400', text: 'text-blue-600', glow: 'shadow-blue-200' },
  epic: { bg: 'bg-purple-50', border: 'border-purple-400', text: 'text-purple-600', glow: 'shadow-purple-200' },
  legendary: { bg: 'bg-amber-50', border: 'border-amber-400', text: 'text-amber-600', glow: 'shadow-amber-200' },
}

export const RARITY_NAMES = {
  common: '普通',
  rare: '稀有',
  epic: '史诗',
  legendary: '传说',
}

export const ACHIEVEMENTS: Achievement[] = [
  {
    id: 'first_name',
    name: '初次见面',
    description: '给你的宠物起一个可爱的名字',
    icon: '✏️',
    rarity: 'common',
    category: 'first',
    condition: (s) => s.hasNamed,
    progress: (s) => ({ current: s.hasNamed ? 1 : 0, total: 1 }),
  },
  {
    id: 'first_feed',
    name: '首次喂食',
    description: '第一次给宠物喂食',
    icon: '🍪',
    rarity: 'common',
    category: 'first',
    condition: (s) => s.totalFeedCount >= 1,
    progress: (s) => ({ current: Math.min(s.totalFeedCount, 1), total: 1 }),
  },
  {
    id: 'first_play',
    name: '首次玩耍',
    description: '第一次和宠物玩耍',
    icon: '🎮',
    rarity: 'common',
    category: 'first',
    condition: (s) => s.totalPlayCount >= 1,
    progress: (s) => ({ current: Math.min(s.totalPlayCount, 1), total: 1 }),
  },
  {
    id: 'feed_10',
    name: '投喂达人',
    description: '累计喂食10次',
    icon: '🍱',
    rarity: 'rare',
    category: 'count',
    condition: (s) => s.totalFeedCount >= 10,
    progress: (s) => ({ current: Math.min(s.totalFeedCount, 10), total: 10 }),
  },
  {
    id: 'play_10',
    name: '快乐伙伴',
    description: '累计玩耍10次',
    icon: '🎯',
    rarity: 'rare',
    category: 'count',
    condition: (s) => s.totalPlayCount >= 10,
    progress: (s) => ({ current: Math.min(s.totalPlayCount, 10), total: 10 }),
  },
  {
    id: 'streak_3',
    name: '三日连续照料',
    description: '连续3天照顾你的宠物',
    icon: '🔥',
    rarity: 'epic',
    category: 'streak',
    condition: (s) => s.consecutiveDays >= 3,
    progress: (s) => ({ current: Math.min(s.consecutiveDays, 3), total: 3 }),
  },
  {
    id: 'streak_7',
    name: '一周守护',
    description: '连续7天照顾你的宠物',
    icon: '💫',
    rarity: 'legendary',
    category: 'streak',
    condition: (s) => s.consecutiveDays >= 7,
    progress: (s) => ({ current: Math.min(s.consecutiveDays, 7), total: 7 }),
  },
  {
    id: 'perfect_status',
    name: '完美状态',
    description: '让饥饿值和快乐值同时达到100',
    icon: '💯',
    rarity: 'epic',
    category: 'special',
    condition: (s) => s.hunger >= 100 && s.happiness >= 100,
    progress: () => ({ current: 0, total: 1 }),
  },
  {
    id: 'evolution_1',
    name: '进化新星',
    description: '完成第一次进化',
    icon: '✨',
    rarity: 'rare',
    category: 'evolution',
    condition: (s) => s.evolutionStage >= 1,
    progress: (s) => ({ current: Math.min(s.evolutionStage, 1), total: 1 }),
  },
  {
    id: 'evolution_max',
    name: '成长大师',
    description: '达到最终进化形态',
    icon: '👑',
    rarity: 'legendary',
    category: 'evolution',
    condition: (s) => s.evolutionStage >= 3,
    progress: (s) => ({ current: Math.min(s.evolutionStage, 3), total: 3 }),
  },
  {
    id: 'feed_50',
    name: '喂食专家',
    description: '累计喂食50次',
    icon: '🍰',
    rarity: 'epic',
    category: 'count',
    condition: (s) => s.totalFeedCount >= 50,
    progress: (s) => ({ current: Math.min(s.totalFeedCount, 50), total: 50 }),
  },
  {
    id: 'play_50',
    name: '亲密无间',
    description: '累计玩耍50次',
    icon: '🤝',
    rarity: 'epic',
    category: 'count',
    condition: (s) => s.totalPlayCount >= 50,
    progress: (s) => ({ current: Math.min(s.totalPlayCount, 50), total: 50 }),
  },
  {
    id: 'total_100',
    name: '百日相伴',
    description: '累计互动100次',
    icon: '💖',
    rarity: 'legendary',
    category: 'count',
    condition: (s) => s.totalFeedCount + s.totalPlayCount >= 100,
    progress: (s) => ({ current: Math.min(s.totalFeedCount + s.totalPlayCount, 100), total: 100 }),
  },
  {
    id: 'early_bird',
    name: '早起鸟儿',
    description: '在早上8点前与宠物互动',
    icon: '🌅',
    rarity: 'rare',
    category: 'special',
    condition: (s) => s.currentHour >= 5 && s.currentHour < 8,
    progress: () => ({ current: 0, total: 1 }),
  },
  {
    id: 'night_owl',
    name: '夜猫子',
    description: '在晚上10点后与宠物互动',
    icon: '🌙',
    rarity: 'rare',
    category: 'special',
    condition: (s) => s.currentHour >= 22 || s.currentHour < 2,
    progress: () => ({ current: 0, total: 1 }),
  },
]

export function checkAchievements(state: AchievementCheckState, unlockedIds: string[]): Achievement[] {
  return ACHIEVEMENTS.filter(
    (a) => !unlockedIds.includes(a.id) && a.condition(state)
  )
}

export function getAchievementProgress(
  achievement: Achievement,
  state: AchievementCheckState
): AchievementProgress {
  const progress = achievement.progress ? achievement.progress(state) : { current: 0, total: 1 }
  return {
    unlocked: achievement.condition(state),
    ...progress,
  }
}
