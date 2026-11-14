import { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'

export type Theme = 'dark' | 'light'

function readPreference<T>(key: string, fallback: T, valid: (value: unknown) => value is T): T {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(key) ?? 'null')
    return valid(value) ? value : fallback
  } catch {
    return fallback
  }
}

export function savePreference(key: string, value: unknown) {
  try { localStorage.setItem(key, JSON.stringify(value)) } catch { /* Preferences are optional in private/restricted browsers. */ }
}

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(() => readPreference('element-atlas-theme', 'dark', (value): value is Theme => value === 'dark' || value === 'light'))
  const [themeTransitioning, setThemeTransitioning] = useState(false)
  const inFlight = useRef(false)
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.documentElement.style.colorScheme = theme
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'light' ? '#edf2ee' : '#0b1117')
    savePreference('element-atlas-theme', theme)
  }, [theme])
  function toggleTheme(origin?: { x: number; y: number }) {
    if (inFlight.current) return
    let applied = false
    const update = () => { applied = true; setTheme((current) => current === 'dark' ? 'light' : 'dark') }
    if (!document.startViewTransition || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      update()
      return
    }
    const root = document.documentElement
    inFlight.current = true
    root.classList.add('theme-changing')
    // Freeze the live scene before either snapshot. Only the circular mask animates.
    flushSync(() => setThemeTransitioning(true))
    const finish = () => {
      root.classList.remove('theme-changing')
      inFlight.current = false
      setThemeTransitioning(false)
    }
    try {
      const transition = document.startViewTransition(() => flushSync(update))
      void transition.ready.then(() => {
        const x = origin?.x ?? window.innerWidth - 80, y = origin?.y ?? 35
        const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y))
        root.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] }, {
          duration: 700, easing: 'cubic-bezier(.16,1,.3,1)', pseudoElement: '::view-transition-new(root)',
        })
      }).catch(() => {})
      void transition.finished.finally(finish).catch(() => {})
    } catch {
      finish()
      if (!applied) update()
    }
  }
  return { theme, themeTransitioning, toggleTheme }
}

export function readSoundPreference() {
  return readPreference('element-atlas-sound', false, (value): value is boolean => typeof value === 'boolean')
}
