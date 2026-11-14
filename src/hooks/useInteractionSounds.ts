import { useCallback, useEffect, useRef, useState } from 'react'
import { audioSupported, InteractionAudio } from '../lib/interactionAudio'
import type { SoundKind } from '../lib/interactionAudio'
import { readSoundPreference, savePreference } from './usePreferences'

export function useInteractionSounds() {
  const supported = audioSupported()
  const [enabled, setEnabled] = useState(() => supported && readSoundPreference())
  const engine = useRef<InteractionAudio | null>(null)

  useEffect(() => {
    savePreference('element-atlas-sound', enabled)
    engine.current?.setEnabled(enabled)
  }, [enabled])

  useEffect(() => () => {
    engine.current?.dispose()
    engine.current = null
  }, [])

  const playSound = useCallback((kind: SoundKind, seed = 0) => {
    if (!enabled || !supported || (kind === 'hover' && !engine.current)) return
    try {
      engine.current ??= new InteractionAudio()
      engine.current.setEnabled(true)
      engine.current.play(kind, seed)
    } catch {
      // Audio is progressive enhancement; browser policy must never break the explorer.
    }
  }, [enabled, supported])

  function toggleSounds() {
    if (!supported) return
    const next = !enabled
    if (next) {
      try {
        engine.current ??= new InteractionAudio()
        engine.current.setEnabled(true)
        engine.current.play('enable')
      } catch { return }
    } else {
      engine.current?.setEnabled(false)
    }
    setEnabled(next)
  }

  return { soundEnabled: enabled, soundSupported: supported, toggleSounds, playSound }
}
