import { PET_TYPE_INFO, STAGE_THRESHOLDS, computeStage, type PetState, type PetType, type EvolutionStage } from './storage'

export interface SharePetData {
  petName: string
  petType: PetType
  hunger: number
  happiness: number
  totalFeedCount: number
  totalPlayCount: number
  stage: EvolutionStage
  stageName: string
}

export function getSharePetData(pet: PetState): SharePetData {
  const totalActionCount = pet.totalFeedCount + pet.totalPlayCount
  const stage = computeStage(totalActionCount)
  const stageInfo = STAGE_THRESHOLDS[stage]
  return {
    petName: pet.petName,
    petType: pet.petType,
    hunger: Math.round(pet.hunger),
    happiness: Math.round(pet.happiness),
    totalFeedCount: pet.totalFeedCount,
    totalPlayCount: pet.totalPlayCount,
    stage,
    stageName: stageInfo.name,
  }
}

export function generateFriendCode(pet: PetState): string {
  const data = getSharePetData(pet)
  const jsonStr = JSON.stringify(data)
  const encoded = btoa(unescape(encodeURIComponent(jsonStr)))
  return `PET-${encoded}`
}

export function parseFriendCode(code: string): SharePetData | null {
  try {
    const cleanCode = code.trim().toUpperCase().startsWith('PET-')
      ? code.trim().substring(4)
      : code.trim()
    const decoded = decodeURIComponent(escape(atob(cleanCode)))
    const data = JSON.parse(decoded) as SharePetData
    if (data.petName && data.petType && typeof data.hunger === 'number' && typeof data.happiness === 'number') {
      return data
    }
    return null
  } catch {
    return null
  }
}

function getPetEmoji(petType: PetType, stage: EvolutionStage, mood: 'happy' | 'normal' | 'hungry' | 'sad'): string {
  const emojiMaps: Record<PetType, Record<EvolutionStage, Record<string, string>>> = {
    cat: {
      0: { happy: '🥚', normal: '🥚', hungry: '🥚', sad: '🥚' },
      1: { happy: '😺', normal: '🐱', hungry: '😿', sad: '😾' },
      2: { happy: '😸', normal: '🐱', hungry: '😿', sad: '😾' },
      3: { happy: '🦁', normal: '🐅', hungry: '😿', sad: '😾' },
    },
    dog: {
      0: { happy: '🥚', normal: '🥚', hungry: '🥚', sad: '🥚' },
      1: { happy: '🐶', normal: '🐕', hungry: '🐕‍🦺', sad: '🐩' },
      2: { happy: '🐕', normal: '🐕', hungry: '🐕‍🦺', sad: '🐩' },
      3: { happy: '🐺', normal: '🐕', hungry: '🐕‍🦺', sad: '🐩' },
    },
    rabbit: {
      0: { happy: '🥚', normal: '🥚', hungry: '🥚', sad: '🥚' },
      1: { happy: '🐰', normal: '🐇', hungry: '🐇', sad: '🐰' },
      2: { happy: '🐰', normal: '🐇', hungry: '🐇', sad: '🐰' },
      3: { happy: '🐰', normal: '🐇', hungry: '🐇', sad: '🐰' },
    },
  }
  return emojiMaps[petType]?.[stage]?.[mood] || '🐾'
}

function getMood(hunger: number, happiness: number): 'happy' | 'normal' | 'hungry' | 'sad' {
  if (hunger >= 70 && happiness >= 70) return 'happy'
  if (hunger < 30) return 'hungry'
  if (happiness < 30) return 'sad'
  return 'normal'
}

function getMoodText(mood: 'happy' | 'normal' | 'hungry' | 'sad', petType: PetType): string {
  switch (mood) {
    case 'happy': return '心情超棒~'
    case 'hungry': return '肚子饿了...'
    case 'sad': return '有点无聊...'
    default: return petType === 'cat' ? '喵~' : petType === 'dog' ? '汪~' : '蹦~'
  }
}

function getStatusText(hunger: number, happiness: number): string {
  const avg = (hunger + happiness) / 2
  if (avg >= 80) return '状态极佳'
  if (avg >= 60) return '状态良好'
  if (avg >= 40) return '状态一般'
  return '需要关爱'
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number
) {
  ctx.beginPath()
  ctx.moveTo(x + radius, y)
  ctx.lineTo(x + width - radius, y)
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius)
  ctx.lineTo(x + width, y + height - radius)
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height)
  ctx.lineTo(x + radius, y + height)
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius)
  ctx.lineTo(x, y + radius)
  ctx.quadraticCurveTo(x, y, x + radius, y)
  ctx.closePath()
}

export async function generateShareCard(data: SharePetData): Promise<string> {
  const canvas = document.createElement('canvas')
  const width = 750
  const height = 1000
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')!

  const bgGradient = ctx.createLinearGradient(0, 0, 0, height)
  bgGradient.addColorStop(0, '#FFF5F0')
  bgGradient.addColorStop(0.5, '#FFE8D6')
  bgGradient.addColorStop(1, '#E8F5E9')
  ctx.fillStyle = bgGradient
  ctx.fillRect(0, 0, width, height)

  ctx.fillStyle = 'rgba(255, 183, 150, 0.3)'
  ctx.beginPath()
  ctx.arc(150, 200, 200, 0, Math.PI * 2)
  ctx.fill()

  ctx.fillStyle = 'rgba(165, 214, 167, 0.3)'
  ctx.beginPath()
  ctx.arc(600, 300, 250, 0, Math.PI * 2)
  ctx.fill()

  drawRoundedRect(ctx, 50, 50, width - 100, height - 100, 40)
  ctx.fillStyle = 'rgba(255, 255, 255, 0.9)'
  ctx.fill()
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)'
  ctx.lineWidth = 3
  ctx.stroke()

  const mood = getMood(data.hunger, data.happiness)
  const petEmoji = getPetEmoji(data.petType, data.stage, mood)
  const petInfo = PET_TYPE_INFO[data.petType]
  const moodText = getMoodText(mood, data.petType)
  const statusText = getStatusText(data.hunger, data.happiness)

  const emojiSize = data.stage === 3 ? 280 : data.stage === 2 ? 240 : data.stage === 1 ? 200 : 160
  ctx.font = `${emojiSize}px serif`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(petEmoji, width / 2, 280)

  ctx.font = 'bold 48px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif'
  ctx.fillStyle = '#374151'
  ctx.fillText(data.petName, width / 2, 450)

  const tagWidth = 160
  const tagHeight = 50
  const tagX = width / 2 - tagWidth / 2
  const tagY = 490
  drawRoundedRect(ctx, tagX, tagY, tagWidth, tagHeight, 25)
  const tagGradient = ctx.createLinearGradient(tagX, tagY, tagX + tagWidth, tagY + tagHeight)
  tagGradient.addColorStop(0, '#FFB74D')
  tagGradient.addColorStop(1, '#FF9800')
  ctx.fillStyle = tagGradient
  ctx.fill()
  ctx.fillStyle = '#FFFFFF'
  ctx.font = 'bold 24px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif'
  ctx.fillText(data.stageName, width / 2, tagY + tagHeight / 2 + 2)

  ctx.font = '28px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif'
  ctx.fillStyle = '#6B7280'
  ctx.fillText(moodText, width / 2, 580)

  ctx.font = 'bold 32px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif'
  ctx.fillStyle = '#4B5563'
  ctx.fillText(statusText, width / 2, 630)

  const barY = 700
  const barHeight = 40
  const barWidth = 500
  const barX = (width - barWidth) / 2
  const barGap = 30

  ctx.fillStyle = '#F3F4F6'
  drawRoundedRect(ctx, barX, barY, barWidth, barHeight, 20)
  ctx.fill()

  const hungerWidth = (data.hunger / 100) * (barWidth - 8)
  const hungerGradient = ctx.createLinearGradient(barX, barY, barX + hungerWidth, barY)
  hungerGradient.addColorStop(0, '#FF8A65')
  hungerGradient.addColorStop(1, '#FF7043')
  ctx.fillStyle = hungerGradient
  drawRoundedRect(ctx, barX + 4, barY + 4, hungerWidth, barHeight - 8, 16)
  ctx.fill()

  ctx.fillStyle = '#FFFFFF'
  ctx.font = 'bold 20px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif'
  ctx.textAlign = 'left'
  ctx.fillText('🍖 饱食度', barX + 20, barY + barHeight / 2 + 2)
  ctx.textAlign = 'right'
  ctx.fillText(`${data.hunger}%`, barX + barWidth - 20, barY + barHeight / 2 + 2)

  const happyY = barY + barHeight + barGap
  ctx.fillStyle = '#F3F4F6'
  drawRoundedRect(ctx, barX, happyY, barWidth, barHeight, 20)
  ctx.fill()

  const happyWidth = (data.happiness / 100) * (barWidth - 8)
  const happyGradient = ctx.createLinearGradient(barX, happyY, barX + happyWidth, happyY)
  happyGradient.addColorStop(0, '#81C784')
  happyGradient.addColorStop(1, '#66BB6A')
  ctx.fillStyle = happyGradient
  drawRoundedRect(ctx, barX + 4, happyY + 4, happyWidth, barHeight - 8, 16)
  ctx.fill()

  ctx.fillStyle = '#FFFFFF'
  ctx.textAlign = 'left'
  ctx.fillText('💖 快乐度', barX + 20, happyY + barHeight / 2 + 2)
  ctx.textAlign = 'right'
  ctx.fillText(`${data.happiness}%`, barX + barWidth - 20, happyY + barHeight / 2 + 2)

  const statsY = happyY + barHeight + 60
  const statItemWidth = barWidth / 3

  ctx.textAlign = 'center'
  ctx.fillStyle = '#6B7280'
  ctx.font = '24px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif'
  ctx.fillText('喂食次数', barX + statItemWidth * 0.5, statsY)
  ctx.fillText('玩耍次数', barX + statItemWidth * 1.5, statsY)
  ctx.fillText('宠物类型', barX + statItemWidth * 2.5, statsY)

  ctx.fillStyle = '#1F2937'
  ctx.font = 'bold 36px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif'
  ctx.fillText(String(data.totalFeedCount), barX + statItemWidth * 0.5, statsY + 50)
  ctx.fillText(String(data.totalPlayCount), barX + statItemWidth * 1.5, statsY + 50)
  ctx.fillText(petInfo.name, barX + statItemWidth * 2.5, statsY + 50)

  const footerY = height - 120
  ctx.fillStyle = '#9CA3AF'
  ctx.font = '24px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText('— 快来领养你的专属小宠物吧 —', width / 2, footerY)

  ctx.fillStyle = '#F59E0B'
  ctx.font = 'bold 28px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif'
  ctx.fillText('🐾 虚拟宠物养成', width / 2, footerY + 50)

  return canvas.toDataURL('image/png')
}

export function downloadImage(dataUrl: string, filename: string = 'pet-share.png') {
  const link = document.createElement('a')
  link.href = dataUrl
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    const textarea = document.createElement('textarea')
    textarea.value = text
    textarea.style.position = 'fixed'
    textarea.style.opacity = '0'
    document.body.appendChild(textarea)
    textarea.select()
    try {
      document.execCommand('copy')
      document.body.removeChild(textarea)
      return true
    } catch {
      document.body.removeChild(textarea)
      return false
    }
  }
}

export function generateShareLink(friendCode: string): string {
  const baseUrl = window.location.origin
  return `${baseUrl}/friend?code=${encodeURIComponent(friendCode)}`
}
