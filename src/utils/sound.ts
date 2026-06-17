import { loadSoundSettings, saveSoundSettings, type SoundSettings } from '@/utils/storage'

let audioContext: AudioContext | null = null
let soundSettings: SoundSettings | null = null

function getAudioContext(): AudioContext {
  if (!audioContext) {
    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    audioContext = new AudioContextClass()
  }
  if (audioContext.state === 'suspended') {
    audioContext.resume()
  }
  return audioContext
}

function loadSettings(): SoundSettings {
  if (!soundSettings) {
    soundSettings = loadSoundSettings()
  }
  return soundSettings
}

export function isSoundEnabled(): boolean {
  return loadSettings().enabled
}

export function setSoundEnabled(enabled: boolean): void {
  const settings = loadSettings()
  settings.enabled = enabled
  saveSoundSettings(settings)
}

export function playChewSound(): void {
  if (!isSoundEnabled()) return

  const ctx = getAudioContext()
  const now = ctx.currentTime

  const numChews = 3
  const chewDuration = 0.12
  const chewInterval = 0.18

  for (let i = 0; i < numChews; i++) {
    const startTime = now + i * chewInterval

    const bufferSize = ctx.sampleRate * chewDuration
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
    const data = buffer.getChannelData(0)

    for (let j = 0; j < bufferSize; j++) {
      const t = j / bufferSize
      const envelope = Math.sin(t * Math.PI)
      data[j] = (Math.random() * 2 - 1) * 0.3 * envelope * (1 - t * 0.5)
    }

    const source = ctx.createBufferSource()
    source.buffer = buffer

    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.setValueAtTime(800, startTime)
    filter.frequency.exponentialRampToValueAtTime(300, startTime + chewDuration)

    const gain = ctx.createGain()
    gain.gain.setValueAtTime(0, startTime)
    gain.gain.linearRampToValueAtTime(0.4, startTime + 0.02)
    gain.gain.exponentialRampToValueAtTime(0.01, startTime + chewDuration)

    source.connect(filter)
    filter.connect(gain)
    gain.connect(ctx.destination)

    source.start(startTime)
  }
}

export function playBellSound(): void {
  if (!isSoundEnabled()) return

  const ctx = getAudioContext()
  const now = ctx.currentTime

  const frequencies = [880, 1320, 1760]
  const durations = [0.15, 0.12, 0.1]

  frequencies.forEach((freq, i) => {
    const osc = ctx.createOscillator()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(freq, now)

    const gain = ctx.createGain()
    gain.gain.setValueAtTime(0, now)
    gain.gain.linearRampToValueAtTime(0.25 - i * 0.05, now + 0.01)
    gain.gain.exponentialRampToValueAtTime(0.001, now + durations[i] + 0.3)

    osc.connect(gain)
    gain.connect(ctx.destination)

    osc.start(now)
    osc.stop(now + durations[i] + 0.3)
  })

  const osc2 = ctx.createOscillator()
  osc2.type = 'triangle'
  osc2.frequency.setValueAtTime(1100, now + 0.1)

  const gain2 = ctx.createGain()
  gain2.gain.setValueAtTime(0, now + 0.1)
  gain2.gain.linearRampToValueAtTime(0.15, now + 0.12)
  gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.5)

  osc2.connect(gain2)
  gain2.connect(ctx.destination)

  osc2.start(now + 0.1)
  osc2.stop(now + 0.5)
}

export function playTeaserSound(): void {
  if (!isSoundEnabled()) return

  const ctx = getAudioContext()
  const now = ctx.currentTime

  const notes = [523.25, 659.25, 783.99, 1046.50]
  const noteDuration = 0.08
  const noteGap = 0.1

  notes.forEach((freq, i) => {
    const startTime = now + i * noteGap

    const osc = ctx.createOscillator()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(freq, startTime)

    const gain = ctx.createGain()
    gain.gain.setValueAtTime(0, startTime)
    gain.gain.linearRampToValueAtTime(0.2, startTime + 0.01)
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + noteDuration)

    osc.connect(gain)
    gain.connect(ctx.destination)

    osc.start(startTime)
    osc.stop(startTime + noteDuration)
  })
}

export function playWhimperSound(): void {
  if (!isSoundEnabled()) return

  const ctx = getAudioContext()
  const now = ctx.currentTime

  const osc = ctx.createOscillator()
  osc.type = 'sine'

  const baseFreq = 320
  osc.frequency.setValueAtTime(baseFreq, now)
  osc.frequency.linearRampToValueAtTime(baseFreq * 1.15, now + 0.15)
  osc.frequency.linearRampToValueAtTime(baseFreq * 0.9, now + 0.4)
  osc.frequency.linearRampToValueAtTime(baseFreq * 1.1, now + 0.6)
  osc.frequency.linearRampToValueAtTime(baseFreq * 0.85, now + 0.9)

  const lfo = ctx.createOscillator()
  lfo.type = 'sine'
  lfo.frequency.setValueAtTime(6, now)

  const lfoGain = ctx.createGain()
  lfoGain.gain.setValueAtTime(15, now)

  lfo.connect(lfoGain)
  lfoGain.connect(osc.frequency)

  const gain = ctx.createGain()
  gain.gain.setValueAtTime(0, now)
  gain.gain.linearRampToValueAtTime(0.18, now + 0.1)
  gain.gain.linearRampToValueAtTime(0.12, now + 0.3)
  gain.gain.linearRampToValueAtTime(0.15, now + 0.5)
  gain.gain.exponentialRampToValueAtTime(0.001, now + 1.0)

  const filter = ctx.createBiquadFilter()
  filter.type = 'lowpass'
  filter.frequency.setValueAtTime(1000, now)

  osc.connect(filter)
  filter.connect(gain)
  gain.connect(ctx.destination)

  osc.start(now)
  lfo.start(now)
  osc.stop(now + 1.0)
  lfo.stop(now + 1.0)
}

export function playCelebrationSound(): void {
  if (!isSoundEnabled()) return

  const ctx = getAudioContext()
  const now = ctx.currentTime

  const melody = [
    { note: 523.25, time: 0, duration: 0.15 },
    { note: 659.25, time: 0.15, duration: 0.15 },
    { note: 783.99, time: 0.3, duration: 0.15 },
    { note: 1046.50, time: 0.45, duration: 0.3 },
    { note: 880, time: 0.8, duration: 0.15 },
    { note: 1046.50, time: 0.95, duration: 0.4 },
  ]

  melody.forEach(({ note, time, duration }) => {
    const startTime = now + time

    const osc = ctx.createOscillator()
    osc.type = 'triangle'
    osc.frequency.setValueAtTime(note, startTime)

    const osc2 = ctx.createOscillator()
    osc2.type = 'sine'
    osc2.frequency.setValueAtTime(note * 2, startTime)

    const gain = ctx.createGain()
    gain.gain.setValueAtTime(0, startTime)
    gain.gain.linearRampToValueAtTime(0.2, startTime + 0.02)
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration)

    const gain2 = ctx.createGain()
    gain2.gain.setValueAtTime(0, startTime)
    gain2.gain.linearRampToValueAtTime(0.1, startTime + 0.02)
    gain2.gain.exponentialRampToValueAtTime(0.001, startTime + duration)

    osc.connect(gain)
    gain.connect(ctx.destination)
    osc2.connect(gain2)
    gain2.connect(ctx.destination)

    osc.start(startTime)
    osc.stop(startTime + duration)
    osc2.start(startTime)
    osc2.stop(startTime + duration)
  })

  const bassStartTime = now + 0.45
  const bassFreq = 130.81
  const bassOsc = ctx.createOscillator()
  bassOsc.type = 'sine'
  bassOsc.frequency.setValueAtTime(bassFreq, bassStartTime)

  const bassGain = ctx.createGain()
  bassGain.gain.setValueAtTime(0, bassStartTime)
  bassGain.gain.linearRampToValueAtTime(0.3, bassStartTime + 0.05)
  bassGain.gain.exponentialRampToValueAtTime(0.001, now + 1.5)

  bassOsc.connect(bassGain)
  bassGain.connect(ctx.destination)

  bassOsc.start(bassStartTime)
  bassOsc.stop(now + 1.5)

  const sparkleFreqs = [1318.51, 1567.98, 2093.00]
  sparkleFreqs.forEach((freq, i) => {
    const sparkleStart = now + 0.6 + i * 0.15
    const sparkleOsc = ctx.createOscillator()
    sparkleOsc.type = 'sine'
    sparkleOsc.frequency.setValueAtTime(freq, sparkleStart)

    const sparkleGain = ctx.createGain()
    sparkleGain.gain.setValueAtTime(0, sparkleStart)
    sparkleGain.gain.linearRampToValueAtTime(0.08, sparkleStart + 0.01)
    sparkleGain.gain.exponentialRampToValueAtTime(0.001, sparkleStart + 0.25)

    sparkleOsc.connect(sparkleGain)
    sparkleGain.connect(ctx.destination)

    sparkleOsc.start(sparkleStart)
    sparkleOsc.stop(sparkleStart + 0.25)
  })
}
