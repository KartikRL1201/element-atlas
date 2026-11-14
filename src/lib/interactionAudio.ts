export type SoundKind = 'hover' | 'tap' | 'select' | 'shimmer' | 'enable'

const notes = [523.25, 587.33, 659.25, 783.99, 880]

/** A short, pitched bubble with a soft glass harmonic. Also works in an OfflineAudioContext. */
export function synthesizeDrop(context: BaseAudioContext, destination: AudioNode, kind: SoundKind, seed = 0, offset = 0) {
  const start = context.currentTime + 0.005 + offset
  const quiet = kind === 'hover'
  const frequency = notes[Math.abs(seed) % notes.length] * (quiet ? 1.3 : kind === 'tap' ? 0.8 : 1)
  const duration = quiet ? 0.13 : 0.36
  const amplitude = quiet ? 0.035 : kind === 'tap' ? 0.075 : 0.14
  const filter = context.createBiquadFilter()
  filter.type = 'lowpass'
  filter.frequency.value = quiet ? 2200 : 3400
  filter.Q.value = 0.55
  filter.connect(destination)
  let finished = 0

  for (const [ratio, volume] of [[1, amplitude], [2.01, amplitude * 0.17]]) {
    const oscillator = context.createOscillator()
    const envelope = context.createGain()
    oscillator.type = 'sine'
    // The rising resonant pitch gives the pluck its little water-drop character.
    oscillator.frequency.setValueAtTime(frequency * ratio * 0.72, start)
    oscillator.frequency.exponentialRampToValueAtTime(frequency * ratio * 1.45, start + 0.035)
    oscillator.frequency.exponentialRampToValueAtTime(frequency * ratio, start + duration * 0.7)
    envelope.gain.setValueAtTime(0, start)
    envelope.gain.linearRampToValueAtTime(volume, start + 0.004)
    envelope.gain.exponentialRampToValueAtTime(0.0001, start + duration)
    envelope.gain.linearRampToValueAtTime(0, start + duration + 0.025)
    oscillator.connect(envelope)
    envelope.connect(filter)
    oscillator.onended = () => {
      oscillator.disconnect()
      envelope.disconnect()
      if (++finished === 2) filter.disconnect()
    }
    oscillator.start(start)
    oscillator.stop(start + duration + 0.03)
  }
}

function makeImpulse(context: AudioContext) {
  const length = Math.floor(context.sampleRate * 1.1)
  const impulse = context.createBuffer(2, length, context.sampleRate)
  let random = 2317
  for (let channel = 0; channel < 2; channel++) {
    const data = impulse.getChannelData(channel)
    let previous = 0
    for (let i = 0; i < length; i++) {
      random = (random * 16807) % 2147483647
      const noise = (random / 2147483647) * 2 - 1
      previous = previous * 0.55 + noise * 0.45
      data[i] = previous * Math.exp(-i / (context.sampleRate * 0.16)) * 0.35
    }
  }
  return impulse
}

export function audioSupported() {
  return Boolean(window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext)
}

/** Created only by a user gesture. There are no downloads, ambient loops, or autoplay. */
export class InteractionAudio {
  private context: AudioContext
  private input: GainNode
  private master: GainNode
  private enabled = false
  private lastHover = -Infinity
  private lastTap = -Infinity

  constructor() {
    const AudioConstructor = window.AudioContext ?? (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AudioConstructor) throw new Error('Web Audio is unavailable')
    this.context = new AudioConstructor()
    this.input = this.context.createGain()
    this.master = this.context.createGain()
    this.master.gain.value = 0
    this.master.connect(this.context.destination)

    const dry = this.context.createGain()
    dry.gain.value = 0.85
    this.input.connect(dry).connect(this.master)

    const reverb = this.context.createConvolver()
    reverb.buffer = makeImpulse(this.context)
    const wet = this.context.createGain()
    wet.gain.value = 0.18
    this.input.connect(reverb).connect(wet).connect(this.master)

    const delay = this.context.createDelay(0.5)
    delay.delayTime.value = 0.12
    const echo = this.context.createGain()
    echo.gain.value = 0.13
    this.input.connect(delay).connect(echo).connect(this.master)
  }

  setEnabled(enabled: boolean) {
    this.enabled = enabled
    const now = this.context.currentTime
    this.master.gain.cancelScheduledValues(now)
    this.master.gain.setTargetAtTime(enabled ? 0.42 : 0, now, 0.012)
  }

  play(kind: SoundKind, seed = 0) {
    if (!this.enabled || this.context.state === 'closed') return
    const now = performance.now()
    if (kind === 'hover') {
      // Hover never resumes a suspended context or produces a rapid stream of notes.
      if (this.context.state !== 'running' || now - this.lastHover < 140) return
      this.lastHover = now
    } else {
      if (now - this.lastTap < 55) return
      this.lastTap = now
      if (this.context.state === 'suspended') void this.context.resume().catch(() => {})
    }
    synthesizeDrop(this.context, this.input, kind, seed)
    if (kind === 'shimmer' || kind === 'enable') {
      synthesizeDrop(this.context, this.input, 'tap', seed + 2, 0.08)
      synthesizeDrop(this.context, this.input, 'hover', seed + 4, 0.16)
    }
  }

  dispose() {
    this.enabled = false
    void this.context.close().catch(() => {})
  }
}
